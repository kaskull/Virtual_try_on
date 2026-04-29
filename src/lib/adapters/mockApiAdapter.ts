import type { TryOnAdapter, TryOnAdapterResult, TryOnInput } from "../types";

interface MockApiAdapterConfig {
  endpoint?: string;
  timeoutMs?: number;
}

interface MockApiResponse {
  imageBase64?: string;
  mimeType?: "image/png" | "image/jpeg" | "image/webp";
  provider?: string;
}

export class MockApiAdapter implements TryOnAdapter {
  public readonly name = "mock-api";
  private readonly endpoint?: string;
  private readonly timeoutMs: number;

  constructor(config: MockApiAdapterConfig) {
    this.endpoint = config.endpoint;
    this.timeoutMs = config.timeoutMs ?? 8_000;
  }

  public async generate(input: TryOnInput, requestId: string): Promise<TryOnAdapterResult> {
    if (!this.endpoint) {
      throw new Error("Mock API endpoint is not configured");
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(this.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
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
        throw new Error(`Mock API failed with status ${response.status}`);
      }

      const body = (await response.json()) as MockApiResponse;
      if (!body.imageBase64) {
        throw new Error("Mock API response is missing imageBase64");
      }

      return {
        imageBase64: body.imageBase64,
        mimeType: body.mimeType ?? "image/png",
        provider: body.provider ?? this.name,
      };
    } finally {
      clearTimeout(timeout);
    }
  }
}
