import { z } from "zod";
import type { TryOnInput, UploadImage } from "./types";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const SUPPORTED_MIME = ["image/png", "image/jpeg", "image/webp"] as const;

const uploadImageSchema = z.object({
  filename: z.string().min(1),
  mimeType: z.enum(SUPPORTED_MIME),
  buffer: z.instanceof(Buffer).refine((value) => value.byteLength > 0, {
    message: "Image file is empty",
  }),
});

const tryOnInputSchema = z.object({
  person: uploadImageSchema,
  garment: uploadImageSchema,
});

export function validateUploadImage(image: UploadImage): UploadImage {
  const parsed = uploadImageSchema.safeParse(image);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid image upload");
  }

  if (image.buffer.byteLength > MAX_IMAGE_BYTES) {
    throw new Error("Image exceeds 5MB limit");
  }

  return image;
}

export function validateTryOnInput(input: TryOnInput): TryOnInput {
  const parsed = tryOnInputSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid try-on input");
  }

  validateUploadImage(input.person);
  validateUploadImage(input.garment);
  return input;
}

export function parseBooleanFlag(value: string | undefined, defaultValue = false): boolean {
  if (value === undefined) {
    return defaultValue;
  }

  return value.toLowerCase() === "true";
}
