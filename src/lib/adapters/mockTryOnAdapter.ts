import crypto from "node:crypto";
import sharp from "sharp";
import type { TryOnAdapter, TryOnAdapterResult, TryOnInput } from "../types";

function hashToOffset(requestId: string): { x: number; y: number } {
  const hash = crypto.createHash("sha256").update(requestId).digest();
  return {
    x: hash[0] % 14,
    y: hash[1] % 14,
  };
}

export class MockTryOnAdapter implements TryOnAdapter {
  public readonly name = "mock-local";

  public async generate(input: TryOnInput, requestId: string): Promise<TryOnAdapterResult> {
    const person = sharp(input.person.buffer);
    const personMetadata = await person.metadata();

    const width = personMetadata.width ?? 768;
    const height = personMetadata.height ?? 1024;

    const garmentWidth = Math.max(120, Math.floor(width * 0.58));
    const garmentHeight = Math.max(120, Math.floor(height * 0.48));

    const garmentResized = await sharp(input.garment.buffer)
      .resize({
        width: garmentWidth,
        height: garmentHeight,
        fit: "inside",
      })
      .modulate({ brightness: 1.03, saturation: 0.95 })
      .png()
      .toBuffer();

    const overlayXBase = Math.floor((width - garmentWidth) / 2);
    const overlayYBase = Math.floor(height * 0.22);
    const offset = hashToOffset(requestId);

    const result = await person
      .resize({ width, height, fit: "cover" })
      .composite([
        {
          input: garmentResized,
          left: overlayXBase + offset.x,
          top: overlayYBase + offset.y,
          blend: "over",
        },
      ])
      .png()
      .toBuffer();

    return {
      mimeType: "image/png",
      imageBase64: result.toString("base64"),
      provider: this.name,
    };
  }
}
