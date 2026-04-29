import { describe, expect, it } from "vitest";
import { validateTryOnInput } from "../../src/lib/validation";

const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47]);

describe("validateTryOnInput", () => {
  it("accepts valid png uploads", () => {
    const result = validateTryOnInput({
      person: {
        filename: "person.png",
        mimeType: "image/png",
        buffer: Buffer.concat([pngSignature, Buffer.from("person")]),
      },
      garment: {
        filename: "garment.png",
        mimeType: "image/png",
        buffer: Buffer.concat([pngSignature, Buffer.from("garment")]),
      },
    });

    expect(result.person.filename).toBe("person.png");
  });

  it("rejects unsupported mime types", () => {
    expect(() =>
      validateTryOnInput({
        person: {
          filename: "person.gif",
          mimeType: "image/gif",
          buffer: Buffer.concat([pngSignature, Buffer.from("bad")]),
        },
        garment: {
          filename: "garment.png",
          mimeType: "image/png",
          buffer: Buffer.concat([pngSignature, Buffer.from("ok")]),
        },
      }),
    ).toThrow();
  });
});
