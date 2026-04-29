import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { processTryOn } from "../../src/lib/tryOnService";

async function fixtureImage(width: number, height: number, hex: string): Promise<Buffer> {
  return sharp({
    create: {
      width,
      height,
      channels: 4,
      background: hex,
    },
  })
    .png()
    .toBuffer();
}

describe("processTryOn", () => {
  it("uses mock mode when modePreference is mock (no public endpoint configured)", async () => {
    const person = await fixtureImage(480, 640, "#e6d8cc");
    const garment = await fixtureImage(360, 420, "#2a6f97");

    const result = await processTryOn(
      {
        person: {
          filename: "person.png",
          mimeType: "image/png",
          buffer: person,
        },
        garment: {
          filename: "garment.png",
          mimeType: "image/png",
          buffer: garment,
        },
      },
      {
        modePreference: "mock",
      },
    );

    expect(result.mode).toBe("mock");
    expect(result.imageBase64.length).toBeGreaterThan(100);
  });

  it("forces mock mode when TRYON_FORCE_MOCK is true", async () => {
    const person = await fixtureImage(400, 520, "#e8d2b8");
    const garment = await fixtureImage(300, 340, "#7a4d8e");

    const result = await processTryOn(
      {
        person: {
          filename: "person.png",
          mimeType: "image/png",
          buffer: person,
        },
        garment: {
          filename: "garment.png",
          mimeType: "image/png",
          buffer: garment,
        },
      },
      {
        forceMock: true,
      },
    );

    expect(result.mode).toBe("mock");
    expect(result.provider).toBe("mock-local");
  });
});
