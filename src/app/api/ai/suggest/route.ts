import { MAX_AI_SUGGESTS_PER_DAY } from "@/lib/constants";
import { isGeminiConfigured, suggestNoteFields } from "@/lib/gemini";
import { accountFromRequest, jsonError } from "@/lib/note-access";
import { consumeAiUse } from "@/lib/note-store";
import { contentTypeFor, noteFileType, validateNoteFile } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const viewer = await accountFromRequest(request, true);
    if (!viewer) return Response.json({ error: "Sign in again to continue." }, { status: 401 });
    if (!isGeminiConfigured()) {
      return Response.json({ error: "Gemini is not configured yet. Fill the fields yourself." }, { status: 503 });
    }
    const file = (await request.formData()).get("file");
    if (!(file instanceof File)) return Response.json({ error: "Choose a PDF, JPEG, or PNG file." }, { status: 400 });
    const fileError = validateNoteFile(file, true);
    if (fileError) return Response.json({ error: fileError }, { status: 400 });
    const fileType = noteFileType(file);
    if (!fileType) return Response.json({ error: "Only PDF, JPEG, and PNG files are allowed." }, { status: 400 });
    const suggestion = await suggestNoteFields(new Uint8Array(await file.arrayBuffer()), contentTypeFor(fileType));
    await consumeAiUse(viewer.account.uid, "suggests", MAX_AI_SUGGESTS_PER_DAY);
    return Response.json({ suggestion });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not suggest fields.";
    if (
      message === "Gemini could not read this file." ||
      message === "Gemini did not return a result." ||
      message === "Gemini is busy right now. Try again in a moment."
    ) {
      return Response.json(
        {
          error:
            message === "Gemini is busy right now. Try again in a moment."
              ? message
              : "Gemini could not read this file. Fill the fields yourself.",
        },
        { status: 502 },
      );
    }
    return jsonError(error);
  }
}
