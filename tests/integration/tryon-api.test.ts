import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { POST } from "../../src/pages/api/tryon";

async function pngFixture(width: number, height: number, color: string): Promise<Uint8Array> {
  return sharp({
    create: {
      width,
      height,
      channels: 4,
      background: color,
    },
  })
    .png()
    .toBuffer();
}

describe("POST /api/tryon", () => {
  it("returns generated image data url", async () => {
    const person = await pngFixture(640, 840, "#d7c4b0");
    const garment = await pngFixture(480, 540, "#24577a");

    const form = new FormData();
    form.append("person", new File([person], "person.png", { type: "image/png" }));
    form.append("garment", new File([garment], "garment.png", { type: "image/png" }));

    const request = new Request("http://localhost/api/tryon", {
      method: "POST",
      body: form,
    });

    const response = await POST({ request } as never);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.imageDataUrl.startsWith("data:image/png;base64,")).toBe(true);
    expect(["public", "mock-api", "mock"]).toContain(body.mode);
  });

  it("returns 400 when missing files", async () => {
    const form = new FormData();
    form.append("person", new File([new Uint8Array([1, 2, 3])], "person.png", { type: "image/png" }));

    const request = new Request("http://localhost/api/tryon", {
      method: "POST",
      body: form,
    });

    const response = await POST({ request } as never);

    expect(response.status).toBe(400);
  });
});
