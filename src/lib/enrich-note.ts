import { isGeminiConfigured, screenNote } from "@/lib/gemini";
import { patchNoteAi, readNoteBytes, readStoredNote } from "@/lib/note-store";

export async function enrichStoredNote(noteId: string) {
  if (!isGeminiConfigured()) return;
  try {
    const note = await readStoredNote(noteId);
    if (!note) return;
    const file = await readNoteBytes(note);
    const screen = await screenNote({
      bytes: file.bytes,
      mime: file.mime,
      subject: note.subject,
      description: note.description,
    });
    await patchNoteAi(noteId, screen);
  } catch (error) {
    console.error("Note screening failed", noteId, error instanceof Error ? error.message : error);
  }
}
