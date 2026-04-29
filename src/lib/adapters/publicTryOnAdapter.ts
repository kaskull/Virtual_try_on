import type { TryOnAdapter, TryOnAdapterResult, TryOnInput } from "../types";

interface PublicAdapterConfig {
  endpoint?: string;
  apiKey?: string;
  timeoutMs?: number;
}

interface PublicTryOnApiResponse {
  imageBase64?: string;
  mimeType?: "image/png" | "image/jpeg" | "image/webp";
}

export class PublicTryOnAdapter implements TryOnAdapter {
  public readonly name = "public-api";
  private readonly endpoint?: string;
  private readonly apiKey?: string;
  private readonly timeoutMs: number;

  constructor(config: PublicAdapterConfig) {
    this.endpoint = config.endpoint;
    this.apiKey = config.apiKey;
    this.timeoutMs = config.timeoutMs ?? 15_000;
  }

  public async generate(input: TryOnInput, requestId: string): Promise<TryOnAdapterResult> {
    if (!this.endpoint) {
      throw new Error("Public try-on endpoint is not configured");
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(this.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(this.apiKey ? { Authorization: `Bearer ${this.apiKey}` } : {}),
        },
        body: JSON.stringify({
          requestId,
          personImageBase64: input.person.buffer.toString("base64"),
          personMimeType: input.person.mimeType,
          garmentImageBase64: input.garment.buffer.toString("base64"),
          garmentMimeType: input.garment.mimeType,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`Public provider failed with status ${response.status}`);
      }

      const body = (await response.json()) as PublicTryOnApiResponse;
      if (!body.imageBase64) {
        throw new Error("Public provider response is missing imageBase64");
      }

      return {
        imageBase64: body.imageBase64,
        mimeType: body.mimeType ?? "image/png",
        provider: this.name,
      };
    } finally {
      clearTimeout(timeout);
    }
  }
}
