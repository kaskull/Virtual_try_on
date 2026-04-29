import type { APIRoute } from "astro";
import { processTryOn, type ModePreference } from "../../lib/tryOnService";

function toBuffer(file: File): Promise<Buffer> {
  return file.arrayBuffer().then((arrayBuffer) => Buffer.from(arrayBuffer));
}

export const POST: APIRoute = async ({ request }) => {
  try {
    const formData = await request.formData();

    const person = formData.get("person");
    const garment = formData.get("garment");

    if (!(person instanceof File) || !(garment instanceof File)) {
      return new Response(
        JSON.stringify({
          error: "Both person and garment images are required",
        }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    const modePreference = (formData.get("modePreference") ?? "mock") as ModePreference;

    const [personBuffer, garmentBuffer] = await Promise.all([toBuffer(person), toBuffer(garment)]);

    const result = await processTryOn(
      {
        person: {
          filename: person.name,
          mimeType: person.type,
          buffer: personBuffer,
        },
        garment: {
          filename: garment.name,
          mimeType: garment.type,
          buffer: garmentBuffer,
        },
      },
      { modePreference },
    );

    return new Response(
      JSON.stringify({
        requestId: result.requestId,
        mode: result.mode,
        fallbackUsed: result.fallbackUsed,
        provider: result.provider,
        durationMs: result.durationMs,
        message: result.message,
        imageDataUrl: `data:${result.mimeType};base64,${result.imageBase64}`,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Unexpected try-on error",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
};
