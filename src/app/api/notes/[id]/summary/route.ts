import { MAX_AI_SUMMARIES_PER_DAY } from "@/lib/constants";
import { isGeminiConfigured, summarizeNote } from "@/lib/gemini";
import { isLocale, type Locale } from "@/lib/messages";
import { accountFromRequest, canReadNote, jsonError } from "@/lib/note-access";
import { consumeAiUse, readNoteBytes, readStoredNote, readStoredSummary, saveNoteSummary } from "@/lib/note-store";

type Context = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: Context) {
  try {
    const viewer = await accountFromRequest(request, true);
    if (!viewer) return Response.json({ error: "Sign in to summarize." }, { status: 401 });
    const { id } = await context.params;
    const note = await readStoredNote(id);
    if (!note) return Response.json({ error: "This note is not in the library." }, { status: 404 });
    if (!canReadNote(note, { uid: viewer.account.uid, role: viewer.person.role })) {
      return Response.json({ error: "This note is not public yet." }, { status: 403 });
    }
    const body = (await request.json().catch(() => ({}))) as { language?: string };
    if (!isLocale(body.language)) {
      return Response.json({ error: "Choose Sinhala, Tamil, or English." }, { status: 400 });
    }
    const language: Locale = body.language;
    const saved = await readStoredSummary(id, language);
    if (saved) return Response.json({ summary: saved, language });
    if (!isGeminiConfigured()) {
      return Response.json({ error: "Summaries are not configured yet." }, { status: 503 });
    }
    const extracted = note.searchText?.trim() ?? "";
    const file = extracted.length >= 80 ? null : await readNoteBytes(note);
    const summary = await summarizeNote({
      title: note.lessonName || `${note.subject} notes`,
      subject: note.subject,
      language,
      source: extracted || note.description,
      bytes: file?.bytes,
      mime: file?.mime,
    });
    await consumeAiUse(viewer.account.uid, "summaries", MAX_AI_SUMMARIES_PER_DAY);
    await saveNoteSummary(id, language, summary);
    return Response.json({ summary, language });
  } catch (error) {
    return jsonError(error);
  }
}
