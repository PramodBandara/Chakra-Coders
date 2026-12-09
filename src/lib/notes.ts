import { getFirebase } from "@/lib/firebase";
import type { Note, QuizQuestion } from "@/lib/types";
import type { NoteInput } from "@/lib/notes-input";

export type { NoteInput } from "@/lib/notes-input";

type DatedNote = Omit<Note, "createdAt" | "updatedAt"> & {
  createdAt: string | null;
  updatedAt: string | null;
};

export type PendingNote = Note & { uploaderName: string; uploaderEmail: string };

function revive(note: DatedNote): Note {
  return {
    ...note,
    createdAt: note.createdAt ? new Date(note.createdAt) : null,
    updatedAt: note.updatedAt ? new Date(note.updatedAt) : null,
  };
}

async function authHeader(required: boolean): Promise<Record<string, string>> {
  const user = getFirebase()?.auth.currentUser;
  if (!user) {
    if (!required) return {};
    throw new Error("Sign in again to continue.");
  }
  return { Authorization: `Bearer ${await user.getIdToken()}` };
}

async function readJson<T>(response: Response): Promise<T & { error?: string }> {
  return (await response.json()) as T & { error?: string };
}

export function noteTitle(note: Pick<Note, "lessonName" | "subject">) {
  return note.lessonName || `${note.subject} notes`;
}

export type LibraryNote = Note & { myRating: number | null };

export async function listApprovedNotes() {
  const response = await fetch("/api/notes?view=library", { headers: await authHeader(false), cache: "no-store" });
  const body = await readJson<{ notes?: Array<DatedNote & { myRating?: number | null }> }>(response);
  if (!response.ok) throw new Error(body.error || "Could not load notes.");
  return (body.notes ?? []).map((note) => ({
    ...revive(note),
    myRating: typeof note.myRating === "number" ? note.myRating : null,
  }));
}

export async function listMyNotes(_uid: string) {
  const response = await fetch("/api/notes?view=mine", { headers: await authHeader(true), cache: "no-store" });
  const body = await readJson<{ notes?: DatedNote[] }>(response);
  if (!response.ok) throw new Error(body.error || "Could not load your notes.");
  return (body.notes ?? []).map(revive);
}

export async function listSavedNotes() {
  const response = await fetch("/api/saved-notes", { headers: await authHeader(true), cache: "no-store" });
  const body = await readJson<{ notes?: Array<DatedNote & { myRating?: number | null }> }>(response);
  if (!response.ok) throw new Error(body.error || "Could not load your saved notes.");
  return (body.notes ?? []).map((note) => ({
    ...revive(note),
    myRating: typeof note.myRating === "number" ? note.myRating : null,
  }));
}

async function updateSavedNote(noteId: string, method: "POST" | "DELETE") {
  const response = await fetch("/api/saved-notes", {
    method,
    headers: { ...(await authHeader(true)), "Content-Type": "application/json" },
    body: JSON.stringify({ noteId }),
  });
  const body = await readJson<Record<string, never>>(response);
  if (!response.ok) throw new Error(body.error || "Could not update your saved notes.");
}

export async function saveNote(noteId: string) {
  await updateSavedNote(noteId, "POST");
}

export async function unsaveNote(noteId: string) {
  await updateSavedNote(noteId, "DELETE");
}

export async function listAllNotes() {
  const response = await fetch("/api/notes?view=all", { headers: await authHeader(true), cache: "no-store" });
  const body = await readJson<{ notes?: Array<DatedNote & { uploaderName?: string; uploaderEmail?: string }> }>(response);
  if (!response.ok) throw new Error(body.error || "Could not load notes.");
  return (body.notes ?? []).map((note) => ({
    ...revive(note),
    uploaderName: note.uploaderName || "Student",
    uploaderEmail: note.uploaderEmail || "",
  }));
}

export async function deleteNote(noteId: string) {
  const response = await fetch(`/api/notes/${noteId}`, { method: "DELETE", headers: await authHeader(true) });
  const body = await readJson<Record<string, never>>(response);
  if (!response.ok) throw new Error(body.error || "Could not delete the note.");
}

export async function listPendingNotes() {
  const response = await fetch("/api/notes?view=pending", { headers: await authHeader(true), cache: "no-store" });
  const body = await readJson<{ notes?: Array<DatedNote & { uploaderName?: string; uploaderEmail?: string }> }>(response);
  if (!response.ok) throw new Error(body.error || "Could not load the review queue.");
  return (body.notes ?? []).map((note) => ({
    ...revive(note),
    uploaderName: note.uploaderName || "Student",
    uploaderEmail: note.uploaderEmail || "",
  }));
}

export async function getNote(noteId: string) {
  const response = await fetch(`/api/notes/${noteId}`, { headers: await authHeader(false), cache: "no-store" });
  const body = await readJson<{ note?: DatedNote; myRating?: number | null; reported?: boolean }>(response);
  if (response.status === 404) return null;
  if (!response.ok || !body.note) throw new Error(body.error || "Could not open this note.");
  return {
    note: revive(body.note),
    myRating: typeof body.myRating === "number" ? body.myRating : null,
    reported: Boolean(body.reported),
  };
}

export type NoteReport = {
  id: string;
  noteId: string;
  reason: string;
  detail: string;
  createdAt: string;
  reporterName: string;
  reporterEmail: string;
  noteTitle: string;
  subject: string;
  status: string | null;
};

export async function reportNote(noteId: string, reason: string, detail: string) {
  const response = await fetch(`/api/notes/${noteId}/report`, {
    method: "POST",
    headers: { ...(await authHeader(true)), "Content-Type": "application/json" },
    body: JSON.stringify({ reason, detail }),
  });
  const body = await readJson<Record<string, never>>(response);
  if (!response.ok) throw new Error(body.error || "Could not send the report.");
}

export async function listReports() {
  const response = await fetch("/api/reports", { headers: await authHeader(true), cache: "no-store" });
  const body = await readJson<{ reports?: NoteReport[] }>(response);
  if (!response.ok) throw new Error(body.error || "Could not load reports.");
  return body.reports ?? [];
}

export async function dismissReport(reportId: string) {
  const response = await fetch("/api/reports", {
    method: "PATCH",
    headers: { ...(await authHeader(true)), "Content-Type": "application/json" },
    body: JSON.stringify({ id: reportId }),
  });
  const body = await readJson<Record<string, never>>(response);
  if (!response.ok) throw new Error(body.error || "Could not close the report.");
}

export async function rateNote(noteId: string, score: number) {
  const response = await fetch(`/api/notes/${noteId}/rating`, {
    method: "POST",
    headers: { ...(await authHeader(true)), "Content-Type": "application/json" },
    body: JSON.stringify({ score }),
  });
  const body = await readJson<{ note?: DatedNote; myRating?: number }>(response);
  if (!response.ok || !body.note) throw new Error(body.error || "Could not save the rating.");
  return { note: revive(body.note), myRating: body.myRating ?? score };
}

function formDataFor(input: NoteInput) {
  const body = new FormData();
  body.set("subject", input.subject);
  body.set("description", input.description);
  body.set("lessonName", input.lessonName);
  body.set("tags", input.tags);
  if (input.file) body.set("file", input.file);
  return body;
}

export async function suggestNoteFields(file: File) {
  const body = new FormData();
  body.set("file", file);
  const response = await fetch("/api/ai/suggest", { method: "POST", headers: await authHeader(true), body });
  const result = await readJson<{ suggestion?: { subject?: string; lessonName?: string; description?: string; tags?: string } }>(response);
  if (!response.ok || !result.suggestion) throw new Error(result.error || "Could not suggest fields.");
  return {
    subject: result.suggestion.subject ?? "",
    lessonName: result.suggestion.lessonName ?? "",
    description: result.suggestion.description ?? "",
    tags: result.suggestion.tags ?? "",
  };
}

export async function summarizeNote(noteId: string, language: "en" | "si" | "ta") {
  const response = await fetch(`/api/notes/${noteId}/summary`, {
    method: "POST",
    headers: { ...(await authHeader(true)), "Content-Type": "application/json" },
    body: JSON.stringify({ language }),
  });
  const body = await readJson<{ summary?: string }>(response);
  if (!response.ok || !body.summary) throw new Error(body.error || "Could not summarize this note.");
  return body.summary;
}

export async function streamQuiz(
  noteId: string,
  language: "en" | "si" | "ta",
  onQuestion: (question: QuizQuestion) => void,
  signal?: AbortSignal,
  fresh = false,
) {
  const response = await fetch(`/api/notes/${noteId}/quiz`, {
    method: "POST",
    headers: { ...(await authHeader(true)), "Content-Type": "application/json" },
    body: JSON.stringify({ language, fresh }),
    signal,
  });
  const type = response.headers.get("content-type") ?? "";
  if (!type.includes("text/event-stream")) {
    const body = await readJson<{ questions?: QuizQuestion[] }>(response);
    if (!response.ok || !body.questions) throw new Error(body.error || "Could not make a quiz.");
    body.questions.forEach(onQuestion);
    return;
  }
  if (!response.body) throw new Error("Could not make a quiz.");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let pending = "";
  let failure = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    pending += decoder.decode(value, { stream: true });
    while (true) {
      const split = pending.indexOf("\n\n");
      if (split === -1) break;
      const raw = pending.slice(0, split);
      pending = pending.slice(split + 2);
      const data = raw
        .split("\n")
        .filter((line) => line.startsWith("data:"))
        .map((line) => line.slice(5).trim())
        .join("\n");
      if (!data) continue;
      let event: { type?: string; question?: QuizQuestion; message?: string };
      try {
        event = JSON.parse(data) as { type?: string; question?: QuizQuestion; message?: string };
      } catch {
        continue;
      }
      if (event.type === "question" && event.question) onQuestion(event.question);
      if (event.type === "error" && event.message) failure = event.message;
    }
  }
  if (failure) throw new Error(failure);
}

export async function createNote(_uid: string, input: NoteInput) {
  const response = await fetch("/api/notes", {
    method: "POST",
    headers: await authHeader(true),
    body: formDataFor(input),
  });
  const body = await readJson<{ id?: string }>(response);
  if (!response.ok || !body.id) throw new Error(body.error || "Could not upload the note.");
  return body.id;
}

export async function resubmitNote(_uid: string, note: Note, input: NoteInput) {
  const response = await fetch(`/api/notes/${note.id}`, {
    method: "POST",
    headers: await authHeader(true),
    body: formDataFor(input),
  });
  const body = await readJson<Record<string, never>>(response);
  if (!response.ok) throw new Error(body.error || "Could not resubmit the note.");
}

export async function moderateNote(noteId: string, decision: "approved" | "declined", declineReason?: string) {
  const response = await fetch(`/api/notes/${noteId}`, {
    method: "PATCH",
    headers: { ...(await authHeader(true)), "Content-Type": "application/json" },
    body: JSON.stringify({ decision, declineReason }),
  });
  const body = await readJson<Record<string, never>>(response);
  if (!response.ok) throw new Error(body.error || "Could not update the note.");
}
