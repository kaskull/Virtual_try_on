export type SupportedImageMime = "image/png" | "image/jpeg" | "image/webp";

export interface UploadImage {
  filename: string;
  mimeType: string;
  buffer: Buffer;
}

export interface TryOnInput {
  person: UploadImage;
  garment: UploadImage;
}

export type TryOnMode = "public" | "mock-api" | "mock";

export interface TryOnResult {
  requestId: string;
  mode: TryOnMode;
  mimeType: SupportedImageMime;
  imageBase64: string;
  provider: string;
  fallbackUsed: boolean;
  durationMs: number;
  message: string;
}

export interface TryOnAdapterResult {
  mimeType: SupportedImageMime;
  imageBase64: string;
  provider: string;
}

export interface TryOnAdapter {
  readonly name: string;
  generate(input: TryOnInput, requestId: string): Promise<TryOnAdapterResult>;
}
