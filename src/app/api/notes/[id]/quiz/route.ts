import { MAX_AI_QUIZZES_PER_DAY } from "@/lib/constants";
import { isGeminiConfigured, streamQuizFromNote } from "@/lib/gemini";
import { isLocale, type Locale } from "@/lib/messages";
import { accountFromRequest, canReadNote, jsonError } from "@/lib/note-access";
import { consumeAiUse, readNoteBytes, readStoredNote, readStoredQuiz, saveNoteQuiz } from "@/lib/note-store";
import type { QuizQuestion } from "@/lib/types";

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
    const body = (await request.json().catch(() => ({}))) as { language?: string; fresh?: boolean };
    if (!isLocale(body.language)) {
      return Response.json({ error: "Choose Sinhala, Tamil, or English." }, { status: 400 });
    }
    const language: Locale = body.language;
    const saved = body.fresh ? null : await readStoredQuiz(id, language);
    if (!saved && !isGeminiConfigured()) {
      return Response.json({ error: "Practice quizzes are not configured yet." }, { status: 503 });
    }
    const extracted = note.searchText?.trim() ?? "";
    const file = saved || extracted.length >= 80 ? null : await readNoteBytes(note);
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const send = (event: unknown) => {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
        };
        const questions: QuizQuestion[] = [];
        try {
          if (saved) {
            for (const question of saved) send({ type: "question", question });
            send({ type: "done" });
            return;
          }
          for await (const question of streamQuizFromNote({
            title: note.lessonName || `${note.subject} notes`,
            subject: note.subject,
            language,
            source: extracted || note.description,
            bytes: file?.bytes,
            mime: file?.mime,
            signal: request.signal,
          })) {
            questions.push(question);
            send({ type: "question", question });
          }
          await consumeAiUse(viewer.account.uid, "quizzes", MAX_AI_QUIZZES_PER_DAY);
          await saveNoteQuiz(id, language, questions);
          send({ type: "done" });
        } catch (error) {
          if (!request.signal.aborted) {
            const message = error instanceof Error ? error.message : "Could not make a quiz.";
            send({ type: "error", message });
          }
        } finally {
          controller.close();
        }
      },
    });
    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
      },
    });
  } catch (error) {
    return jsonError(error);
  }
}
