import crypto from "node:crypto";
import express from "express";
import sharp from "sharp";

const app = express();
app.use(express.json({ limit: "20mb" }));

function requiredString(value, name) {
  if (typeof value !== "string" || value.length === 0) {
    throw new Error(`${name} is required`);
  }
}

function hashOffset(seed) {
  const hash = crypto.createHash("sha256").update(seed).digest();
  return {
    x: hash[0] % 10,
    y: hash[1] % 12,
  };
}

app.get("/health", (_, response) => {
  response.json({ ok: true, service: "virtual-tryon-mock-api" });
});

app.post("/tryon", async (request, response) => {
  try {
    const {
      requestId,
      personImageBase64,
      garmentImageBase64,
      personMimeType = "image/png",
      garmentMimeType = "image/png",
    } = request.body || {};

    requiredString(requestId, "requestId");
    requiredString(personImageBase64, "personImageBase64");
    requiredString(garmentImageBase64, "garmentImageBase64");

    const personBuffer = Buffer.from(personImageBase64, "base64");
    const garmentBuffer = Buffer.from(garmentImageBase64, "base64");

    const person = sharp(personBuffer);
    const metadata = await person.metadata();

    const width = metadata.width || 768;
    const height = metadata.height || 1024;

    const garmentWidth = Math.max(120, Math.floor(width * 0.57));
    const garmentHeight = Math.max(120, Math.floor(height * 0.48));

    const overlay = await sharp(garmentBuffer)
      .resize({ width: garmentWidth, height: garmentHeight, fit: "inside" })
      .modulate({ brightness: 1.02, saturation: 0.96 })
      .png()
      .toBuffer();

    const offset = hashOffset(`${requestId}:${personMimeType}:${garmentMimeType}`);
    const left = Math.floor((width - garmentWidth) / 2) + offset.x;
    const top = Math.floor(height * 0.22) + offset.y;

    const result = await person
      .resize({ width, height, fit: "cover" })
      .composite([{ input: overlay, left, top, blend: "over" }])
      .png()
      .toBuffer();

    response.json({
      provider: "tools-mock-api",
      mode: "mock-api",
      mimeType: "image/png",
      imageBase64: result.toString("base64"),
    });
  } catch (error) {
    response.status(400).json({
      error: error instanceof Error ? error.message : "Invalid request",
    });
  }
});

const port = Number(process.env.PORT || 5050);
app.listen(port, () => {
  // Keep startup output short for local tooling.
  console.log(`mock-api listening on http://127.0.0.1:${port}`);
});
