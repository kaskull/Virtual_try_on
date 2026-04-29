import { Client } from "@gradio/client";
import type { TryOnAdapter, TryOnAdapterResult, TryOnInput } from "../types";

export interface HuggingFaceAdapterConfig {
  spaceId?: string;
  timeoutMs?: number;
}

export class HuggingFaceAdapter implements TryOnAdapter {
  public readonly name = "huggingface-idmvton";
  private readonly spaceId: string;
  private readonly timeoutMs: number;

  constructor(config: HuggingFaceAdapterConfig = {}) {
    // IDM-VTON exposes api_name='tryon' and launch() without api_open=False
    this.spaceId = config.spaceId ?? "yisol/IDM-VTON";
    this.timeoutMs = config.timeoutMs ?? 180_000;
  }

  public async generate(input: TryOnInput, _requestId: string): Promise<TryOnAdapterResult> {
    const client = await Client.connect(this.spaceId);

    const personBlob = new Blob([input.person.buffer], { type: input.person.mimeType });
    const garmentBlob = new Blob([input.garment.buffer], { type: input.garment.mimeType });

    // IDM-VTON /tryon inputs:
    //  0: imgs (ImageEditor)  → { background: Blob, layers: [], composite: null }
    //  1: garm_img (Image)    → Blob
    //  2: prompt              → garment description text
    //  3: is_checked          → true  (auto-generate mask)
    //  4: is_checked_crop     → true  (auto-crop & resize)
    //  5: denoise_steps       → 30
    //  6: seed                → 42
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    let result: { data: unknown[] };
    try {
      result = (await client.predict("/tryon", [
        { background: personBlob, layers: [], composite: null },
        garmentBlob,
        "a garment",
        true,
        true,
        30,
        42,
      ])) as { data: unknown[] };
    } finally {
      clearTimeout(timer);
    }

    return this.extractResult(result.data);
  }

  private async extractResult(data: unknown[]): Promise<TryOnAdapterResult> {
    const first = data?.[0];

    let imageUrl: string | undefined;

    if (typeof first === "string") {
      imageUrl = first;
    } else if (first && typeof first === "object") {
      const obj = first as Record<string, unknown>;
      imageUrl = (obj.url ?? obj.path) as string | undefined;
    }

    if (!imageUrl) {
      throw new Error("No image URL in IDM-VTON response");
    }

    // Relative paths from Gradio need the Space base URL prepended
    if (imageUrl.startsWith("/")) {
      imageUrl = `https://yisol-idm-vton.hf.space${imageUrl}`;
    }

    const resp = await fetch(imageUrl);
    if (!resp.ok) {
      throw new Error(`Failed to fetch result from IDM-VTON: ${resp.status}`);
    }

    const buf = await resp.arrayBuffer();
    const imageBase64 = Buffer.from(buf).toString("base64");
    const ct = resp.headers.get("content-type") ?? "image/png";
    const mimeType: "image/png" | "image/jpeg" = ct.includes("jpeg") ? "image/jpeg" : "image/png";

    return { imageBase64, mimeType, provider: this.name };
  }
}
