import { MAX_AI_QUIZZES_PER_DAY } from "@/lib/constants";
import { isGeminiConfigured, quizFromNote } from "@/lib/gemini";
import { accountFromRequest, canReadNote, jsonError } from "@/lib/note-access";
import { consumeAiUse, readNoteBytes, readStoredNote, readStoredQuiz, saveNoteQuiz } from "@/lib/note-store";

type Context = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: Context) {
  try {
    const viewer = await accountFromRequest(request, true);
    if (!viewer) return Response.json({ error: "Sign in to practice." }, { status: 401 });
    const { id } = await context.params;
    const note = await readStoredNote(id);
    if (!note) return Response.json({ error: "This note is not in the library." }, { status: 404 });
    if (!canReadNote(note, { uid: viewer.account.uid, role: viewer.person.role })) {
      return Response.json({ error: "This note is not public yet." }, { status: 403 });
    }
    const body = (await request.json().catch(() => ({}))) as { fresh?: boolean };
    if (!body.fresh) {
      const saved = await readStoredQuiz(id);
      if (saved && saved.length > 0) return Response.json({ questions: saved });
    }
    if (!isGeminiConfigured()) {
      return Response.json({ error: "Practice quizzes are not configured yet." }, { status: 503 });
    }
    const extracted = note.searchText?.trim() ?? "";
    const file = extracted.length >= 80 ? null : await readNoteBytes(note);
    const questions = await quizFromNote({
      title: note.lessonName || `${note.subject} notes`,
      subject: note.subject,
      source: extracted || note.description,
      bytes: file?.bytes,
      mime: file?.mime,
    });
    await consumeAiUse(viewer.account.uid, "quizzes", MAX_AI_QUIZZES_PER_DAY);
    await saveNoteQuiz(id, questions);
    return Response.json({ questions });
  } catch (error) {
    return jsonError(error);
  }
}
