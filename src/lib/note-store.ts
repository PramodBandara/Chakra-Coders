import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { MAX_UPLOADS_PER_DAY, PRIOR_SCORE, RATING_PRIOR_VOTES } from "@/lib/constants";
import { listPeople } from "@/lib/directory";
import type { VerifiedAccount } from "@/lib/firebase-token";
import type { Locale } from "@/lib/messages";
import type { AiFlag, Note, NoteFileType, NoteStatus, QuizQuestion } from "@/lib/types";
import {
  contentTypeFor,
  noteFileType,
  parseTags,
  safeFileName,
  validateNoteFields,
  validateNoteFile,
} from "@/lib/validation";

type StoredNote = {
  id: string;
  uploaderId: string;
  subject: string;
  description: string;
  lessonName: string | null;
  tags: string[];
  status: NoteStatus;
  filePath: string;
  fileType: NoteFileType;
  avgRating: number;
  ratingCount: number;
  score: number;
  approvalRewarded?: boolean;
  declineReason: string | null;
  summary?: string | null;
  searchText?: string | null;
  aiFlags?: AiFlag[];
  quiz?: QuizQuestion[] | null;
  quizzes?: Partial<Record<Locale, QuizQuestion[]>>;
  summaries?: Partial<Record<Locale, string>>;
  createdAt: string;
  updatedAt: string;
};

const USAGE = "ai-usage.json";
const REPORTS = "reports.json";

type StoredReport = {
  id: string;
  noteId: string;
  userId: string;
  reason: string;
  detail: string;
  createdAt: string;
  status: "open" | "dismissed";
};

type AiUsage = Record<string, { day: string; suggests: number; quizzes: number; summaries: number }>;

const BUCKET = "note-files";
const INDEX = "notes.json";
const RATINGS = "ratings.json";
const SAVED_NOTES = "saved-notes.json";

let ready: Promise<void> | null = null;
let writeChain: Promise<void> = Promise.resolve();

function supabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase is not configured on the server.");
  return { url, key };
}

async function storageFetch(path: string, init: RequestInit = {}) {
  const { url, key } = supabaseConfig();
  return fetch(`${url}/storage/v1/${path}`, {
    ...init,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });
}

async function ensureBucket() {
  ready ??= (async () => {
    const existing = await storageFetch(`bucket/${BUCKET}`);
    if (existing.ok) return;
    const created = await storageFetch("bucket", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: BUCKET, public: false }),
    });
    if (created.ok || created.status === 409) return;
    const check = await storageFetch(`bucket/${BUCKET}`);
    if (!check.ok) throw new Error("Could not prepare note storage.");
  })().catch((error) => {
    ready = null;
    throw error;
  });
  await ready;
}

async function readJsonFile<T>(name: string, fallback: T): Promise<T> {
  await ensureBucket();
  const response = await storageFetch(`object/${BUCKET}/${name}`);
  if (response.status === 400 || response.status === 404) return fallback;
  if (!response.ok) throw new Error("Could not read notes.");
  return (await response.json()) as T;
}

async function writeJsonFile(name: string, data: unknown) {
  await ensureBucket();
  const response = await storageFetch(`object/${BUCKET}/${name}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-upsert": "true" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error("Could not save the note.");
}

function normalizeNote(note: StoredNote): StoredNote {
  return {
    ...note,
    summary: note.summary ?? null,
    searchText: note.searchText ?? null,
    aiFlags: Array.isArray(note.aiFlags) ? note.aiFlags : [],
    quiz: Array.isArray(note.quiz) ? note.quiz : null,
  };
}

async function readNotes() {
  const notes = await readJsonFile<StoredNote[]>(INDEX, []);
  return Array.isArray(notes) ? notes.map(normalizeNote) : [];
}

async function writeNotes(notes: StoredNote[]) {
  await writeJsonFile(INDEX, notes);
}

type RatingRow = { noteId: string; userId: string; score: number };
type SavedNoteRow = { noteId: string; userId: string; savedAt: string };

async function readRatings() {
  const ratings = await readJsonFile<RatingRow[]>(RATINGS, []);
  return Array.isArray(ratings) ? ratings : [];
}

async function writeRatings(ratings: RatingRow[]) {
  await writeJsonFile(RATINGS, ratings);
}

async function readSavedNoteRows() {
  const rows = await readJsonFile<SavedNoteRow[]>(SAVED_NOTES, []);
  return Array.isArray(rows) ? rows : [];
}

async function writeSavedNoteRows(rows: SavedNoteRow[]) {
  await writeJsonFile(SAVED_NOTES, rows);
}

function weightedScore(average: number, count: number) {
  const votes = RATING_PRIOR_VOTES;
  return (count / (count + votes)) * average + (votes / (count + votes)) * PRIOR_SCORE;
}

function locked<T>(task: () => Promise<T>) {
  const run = writeChain.then(task, task);
  writeChain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function fileAccessSecret() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("Supabase is not configured on the server.");
  return key;
}

export function fileAccessUrl(noteId: string) {
  const expires = Date.now() + 6 * 60 * 60 * 1000;
  const payload = `${noteId}.${expires}`;
  const signature = createHmac("sha256", fileAccessSecret()).update(payload).digest("base64url");
  return `/api/notes/${noteId}/file?access=${expires}.${signature}`;
}

export function fileAccessValid(noteId: string, access: string | null) {
  if (!access) return false;
  const splitAt = access.indexOf(".");
  if (splitAt <= 0) return false;
  const expires = Number(access.slice(0, splitAt));
  const signature = access.slice(splitAt + 1);
  if (!Number.isFinite(expires) || expires < Date.now() || !signature) return false;
  const expected = createHmac("sha256", fileAccessSecret()).update(`${noteId}.${expires}`).digest("base64url");
  const given = Buffer.from(signature);
  const wanted = Buffer.from(expected);
  return given.length === wanted.length && timingSafeEqual(given, wanted);
}

export function clientNote(note: StoredNote): Note {
  return {
    id: note.id,
    uploaderId: note.uploaderId,
    subject: note.subject,
    description: note.description,
    lessonName: note.lessonName,
    tags: note.tags,
    summary: note.summary ?? null,
    searchText: note.searchText ?? null,
    aiFlags: note.aiFlags ?? [],
    status: note.status,
    fileUrl: note.status === "approved" ? `/api/notes/${note.id}/file` : fileAccessUrl(note.id),
    fileType: note.fileType,
    avgRating: note.avgRating,
    ratingCount: note.ratingCount,
    score: note.score,
    declineReason: note.declineReason,
    createdAt: new Date(note.createdAt),
    updatedAt: new Date(note.updatedAt),
  };
}

function startOfToday() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  return start;
}

export async function listStoredNotes(view: "library" | "mine" | "pending" | "all", uid?: string) {
  const notes = await readNotes();
  const visible = notes.filter((note) => {
    if (view === "all") return true;
    if (view === "library") return note.status === "approved";
    if (view === "mine") return note.uploaderId === uid;
    return note.status === "pending";
  });
  visible.sort((a, b) => {
    if (view === "library") {
      const rank = (note: StoredNote) => (note.ratingCount > 0 ? note.score : PRIOR_SCORE);
      return rank(b) - rank(a) || b.createdAt.localeCompare(a.createdAt);
    }
    if (view === "pending") return a.createdAt.localeCompare(b.createdAt);
    return b.createdAt.localeCompare(a.createdAt);
  });
  const selected = visible.slice(0, view === "library" ? 60 : view === "all" ? 200 : 50);
  const ratings = uid ? await readRatings() : [];
  const people = view === "pending" || view === "all" ? await listPeople().catch(() => []) : [];
  return selected.map((note) => {
    const person = people.find((item) => item.id === note.uploaderId);
    return {
      ...clientNote(note),
      myRating: ratings.find((rating) => rating.noteId === note.id && rating.userId === uid)?.score ?? null,
      ...(view === "pending" || view === "all"
        ? { uploaderName: person?.name || "Student", uploaderEmail: person?.email || "" }
        : {}),
    };
  });
}

export async function listStoredSavedNotes(userId: string) {
  const [savedRows, notes, ratings] = await Promise.all([readSavedNoteRows(), readNotes(), readRatings()]);
  const notesById = new Map(notes.map((note) => [note.id, note]));
  return savedRows
    .filter((saved) => saved.userId === userId && notesById.get(saved.noteId)?.status === "approved")
    .sort((a, b) => b.savedAt.localeCompare(a.savedAt))
    .flatMap((saved) => {
      const note = notesById.get(saved.noteId);
      if (!note || note.status !== "approved") return [];
      return [{
        ...clientNote(note),
        myRating: ratings.find((rating) => rating.noteId === note.id && rating.userId === userId)?.score ?? null,
      }];
    });
}

export async function saveStoredNote(userId: string, noteId: string) {
  return locked(async () => {
    const notes = await readNotes();
    const note = notes.find((item) => item.id === noteId);
    if (!note || note.status !== "approved") {
      throw Object.assign(new Error("This approved note is no longer available."), { status: 404 });
    }

    const savedRows = await readSavedNoteRows();
    if (!savedRows.some((saved) => saved.userId === userId && saved.noteId === noteId)) {
      savedRows.push({ userId, noteId, savedAt: new Date().toISOString() });
      await writeSavedNoteRows(savedRows);
    }
    return { noteId, saved: true };
  });
}

export async function unsaveStoredNote(userId: string, noteId: string) {
  return locked(async () => {
    const savedRows = await readSavedNoteRows();
    const nextRows = savedRows.filter((saved) => saved.userId !== userId || saved.noteId !== noteId);
    if (nextRows.length !== savedRows.length) await writeSavedNoteRows(nextRows);
    return { noteId, saved: false };
  });
}

export async function readStoredNote(id: string) {
  const notes = await readNotes();
  return notes.find((note) => note.id === id) ?? null;
}

async function saveFile(uid: string, noteId: string, file: File) {
  const fileType = noteFileType(file);
  if (!fileType) throw new Error("Only PDF, JPEG, and PNG files are allowed.");
  const filePath = `${uid}/${noteId}/${safeFileName(file.name, fileType)}`;
  const bytes = new Uint8Array(await file.arrayBuffer());
  const response = await storageFetch(`object/${BUCKET}/${filePath}`, {
    method: "POST",
    headers: {
      "Content-Type": contentTypeFor(fileType),
      "x-upsert": "true",
    },
    body: bytes,
  });
  if (!response.ok) throw new Error("Could not store the file.");
  return { filePath, fileType };
}

export async function createStoredNote(account: VerifiedAccount, input: FormData) {
  const file = input.get("file");
  const fields = {
    subject: String(input.get("subject") ?? ""),
    description: String(input.get("description") ?? ""),
    lessonName: String(input.get("lessonName") ?? ""),
  };
  const fieldError = validateNoteFields(fields);
  if (fieldError) throw new Error(fieldError);
  if (!(file instanceof File)) throw new Error("Choose a PDF, JPEG, or PNG file.");
  const fileError = validateNoteFile(file, true);
  if (fileError) throw new Error(fileError);

  return locked(async () => {
    const notes = await readNotes();
    const start = startOfToday();
    const uploadedToday = notes.filter((note) => note.uploaderId === account.uid && new Date(note.createdAt) >= start).length;
    if (uploadedToday >= MAX_UPLOADS_PER_DAY) {
      throw new Error(`You can upload ${MAX_UPLOADS_PER_DAY} notes per day.`);
    }
    const id = randomUUID();
    const stored = await saveFile(account.uid, id, file);
    const now = new Date().toISOString();
    const note: StoredNote = {
      id,
      uploaderId: account.uid,
      subject: fields.subject.trim(),
      description: fields.description.trim(),
      lessonName: fields.lessonName.trim() || null,
      tags: parseTags(String(input.get("tags") ?? "")),
      status: "pending",
      filePath: stored.filePath,
      fileType: stored.fileType,
      avgRating: 0,
      ratingCount: 0,
      score: PRIOR_SCORE,
      declineReason: null,
      summary: null,
      searchText: null,
      aiFlags: [],
      quiz: null,
      createdAt: now,
      updatedAt: now,
    };
    notes.push(note);
    await writeNotes(notes);
    return clientNote(note);
  });
}

export async function resubmitStoredNote(account: VerifiedAccount, noteId: string, input: FormData) {
  const fields = {
    subject: String(input.get("subject") ?? ""),
    description: String(input.get("description") ?? ""),
    lessonName: String(input.get("lessonName") ?? ""),
  };
  const fieldError = validateNoteFields(fields);
  if (fieldError) throw new Error(fieldError);
  const file = input.get("file");
  const replacement = file instanceof File && file.size > 0 ? file : null;
  const fileError = validateNoteFile(replacement, false);
  if (fileError) throw new Error(fileError);

  return locked(async () => {
    const notes = await readNotes();
    const note = notes.find((item) => item.id === noteId);
    if (!note) throw new Error("This note is not in the library.");
    if (note.uploaderId !== account.uid) throw new Error("You can only edit your own notes.");
    if (note.status !== "declined") throw new Error("Only declined notes can be resubmitted.");
    if (replacement) {
      const stored = await saveFile(account.uid, note.id, replacement);
      note.filePath = stored.filePath;
      note.fileType = stored.fileType;
    }
    note.subject = fields.subject.trim();
    note.description = fields.description.trim();
    note.lessonName = fields.lessonName.trim() || null;
    note.tags = parseTags(String(input.get("tags") ?? ""));
    note.status = "pending";
    note.declineReason = null;
    note.summary = null;
    note.searchText = null;
    note.aiFlags = [];
    note.quiz = null;
    note.quizzes = {};
    note.summaries = {};
    note.updatedAt = new Date().toISOString();
    await writeNotes(notes);
    return clientNote(note);
  });
}

export async function moderateStoredNote(noteId: string, decision: "approved" | "declined", declineReason?: string) {
  return locked(async () => {
    const notes = await readNotes();
    const note = notes.find((item) => item.id === noteId);
    if (!note) throw new Error("This note is not in the review queue.");
    if (decision === "declined") {
      const reason = declineReason?.trim() ?? "";
      if (!reason) throw new Error("Add a reason before declining.");
      if (reason.length > 300) throw new Error("Keep the decline reason under 300 characters.");
      note.status = "declined";
      note.declineReason = reason;
    } else {
      note.status = "approved";
      note.declineReason = null;
    }
    note.updatedAt = new Date().toISOString();
    await writeNotes(notes);
    return clientNote(note);
  });
}

async function deleteStoredFile(filePath: string) {
  const response = await storageFetch(`object/${BUCKET}/${filePath}`, { method: "DELETE" });
  if (response.ok || response.status === 404) return;
  throw new Error("Could not delete the file.");
}

export async function deleteStoredNote(noteId: string) {
  return locked(async () => {
    const notes = await readNotes();
    const note = notes.find((item) => item.id === noteId);
    if (!note) throw new Error("This note is no longer available.");
    await deleteStoredFile(note.filePath);
    await writeNotes(notes.filter((item) => item.id !== noteId));
    const ratings = await readRatings();
    await writeRatings(ratings.filter((rating) => rating.noteId !== noteId));
    const reports = await readReports();
    await writeReports(reports.filter((report) => report.noteId !== noteId));
  });
}

async function readReports() {
  const reports = await readJsonFile<StoredReport[]>(REPORTS, []);
  return Array.isArray(reports) ? reports : [];
}

async function writeReports(reports: StoredReport[]) {
  await writeJsonFile(REPORTS, reports);
}

export async function viewerReportedNote(noteId: string, userId: string | undefined) {
  if (!userId) return false;
  const reports = await readReports();
  return reports.some((report) => report.noteId === noteId && report.userId === userId && report.status === "open");
}

export async function reportStoredNote(userId: string, noteId: string, reason: string, detail: string) {
  return locked(async () => {
    const notes = await readNotes();
    const note = notes.find((item) => item.id === noteId);
    if (!note || note.status !== "approved") throw new Error("Only approved notes can be reported.");
    if (note.uploaderId === userId) throw new Error("You cannot report your own note.");
    const reports = await readReports();
    const existing = reports.find((report) => report.noteId === noteId && report.userId === userId && report.status === "open");
    if (existing) {
      existing.reason = reason;
      existing.detail = detail;
      existing.createdAt = new Date().toISOString();
    } else {
      reports.push({
        id: randomUUID(),
        noteId,
        userId,
        reason,
        detail,
        createdAt: new Date().toISOString(),
        status: "open",
      });
    }
    await writeReports(reports);
  });
}

export async function listOpenReports() {
  const reports = (await readReports()).filter((report) => report.status === "open");
  reports.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const notes = await readNotes();
  const people = await listPeople().catch(() => []);
  return reports.slice(0, 100).map((report) => {
    const note = notes.find((item) => item.id === report.noteId);
    const person = people.find((item) => item.id === report.userId);
    return {
      id: report.id,
      noteId: report.noteId,
      reason: report.reason,
      detail: report.detail,
      createdAt: report.createdAt,
      reporterName: person?.name || "Student",
      reporterEmail: person?.email || "",
      noteTitle: note ? note.lessonName || `${note.subject} notes` : "Note removed",
      subject: note?.subject ?? "",
      status: note?.status ?? null,
    };
  });
}

export async function dismissStoredReport(reportId: string) {
  return locked(async () => {
    const reports = await readReports();
    const report = reports.find((item) => item.id === reportId && item.status === "open");
    if (!report) throw new Error("This report is no longer open.");
    report.status = "dismissed";
    await writeReports(reports);
  });
}

export async function myRatingFor(noteId: string, userId: string | undefined) {
  if (!userId) return null;
  const ratings = await readRatings();
  return ratings.find((rating) => rating.noteId === noteId && rating.userId === userId)?.score ?? null;
}

export async function rateStoredNote(userId: string, noteId: string, score: number) {
  if (!Number.isInteger(score) || score < 0 || score > 10) {
    throw new Error("Choose a whole number from 0 to 10.");
  }
  return locked(async () => {
    const notes = await readNotes();
    const note = notes.find((item) => item.id === noteId);
    if (!note || note.status !== "approved") throw new Error("Only approved notes can be rated.");
    const ratings = await readRatings();
    const existing = ratings.find((rating) => rating.noteId === noteId && rating.userId === userId);
    if (existing) existing.score = score;
    else ratings.push({ noteId, userId, score });
    const mine = ratings.filter((rating) => rating.noteId === noteId);
    const average = mine.reduce((total, rating) => total + rating.score, 0) / mine.length;
    note.avgRating = Math.round(average * 10) / 10;
    note.ratingCount = mine.length;
    note.score = weightedScore(note.avgRating, note.ratingCount);
    note.updatedAt = new Date().toISOString();
    await writeRatings(ratings);
    await writeNotes(notes);
    return { note: clientNote(note), myRating: score };
  });
}

export async function readNoteBytes(note: StoredNote) {
  const response = await storageFetch(`object/${BUCKET}/${note.filePath}`);
  if (!response.ok) throw new Error("The file is not available.");
  return { bytes: new Uint8Array(await response.arrayBuffer()), mime: contentTypeFor(note.fileType) };
}

export async function patchNoteAi(
  noteId: string,
  patch: { summary: string | null; searchText: string | null; aiFlags: AiFlag[] },
) {
  await locked(async () => {
    const notes = await readNotes();
    const note = notes.find((item) => item.id === noteId);
    if (!note) return;
    note.summary = patch.summary;
    note.searchText = patch.searchText;
    note.aiFlags = patch.aiFlags;
    note.updatedAt = new Date().toISOString();
    await writeNotes(notes);
  });
}

export async function readStoredQuiz(noteId: string, language: Locale) {
  const note = await readStoredNote(noteId);
  const saved = note?.quizzes?.[language];
  if (Array.isArray(saved) && saved.length > 0) return saved;
  if (language === "en" && Array.isArray(note?.quiz) && note.quiz.length > 0) return note.quiz;
  return null;
}

export async function saveNoteQuiz(noteId: string, language: Locale, quiz: QuizQuestion[]) {
  await locked(async () => {
    const notes = await readNotes();
    const note = notes.find((item) => item.id === noteId);
    if (!note) throw new Error("This note is not in the library.");
    note.quizzes = { ...note.quizzes, [language]: quiz };
    if (language === "en") note.quiz = quiz;
    note.updatedAt = new Date().toISOString();
    await writeNotes(notes);
  });
}

export async function readStoredSummary(noteId: string, language: "en" | "si" | "ta") {
  const note = await readStoredNote(noteId);
  return note?.summaries?.[language]?.trim() || null;
}

export async function saveNoteSummary(noteId: string, language: "en" | "si" | "ta", summary: string) {
  await locked(async () => {
    const notes = await readNotes();
    const note = notes.find((item) => item.id === noteId);
    if (!note) throw new Error("This note is not in the library.");
    note.summaries = { ...note.summaries, [language]: summary };
    note.updatedAt = new Date().toISOString();
    await writeNotes(notes);
  });
}

export async function consumeAiUse(uid: string, kind: "suggests" | "quizzes" | "summaries", limit: number) {
  await locked(async () => {
    const usage = await readJsonFile<AiUsage>(USAGE, {});
    const day = new Date().toISOString().slice(0, 10);
    const saved = usage[uid]?.day === day ? usage[uid] : null;
    const current = {
      day,
      suggests: saved?.suggests ?? 0,
      quizzes: saved?.quizzes ?? 0,
      summaries: saved?.summaries ?? 0,
    };
    if (current[kind] >= limit) {
      const error = new Error(`You can use this ${limit} times per day.`) as Error & { status?: number };
      error.status = 429;
      throw error;
    }
    current[kind] += 1;
    usage[uid] = current;
    await writeJsonFile(USAGE, usage);
  });
}

export async function readNoteFile(note: StoredNote) {
  const response = await storageFetch(`object/${BUCKET}/${note.filePath}`);
  if (!response.ok || !response.body) throw new Error("The file is not available.");
  return new Response(response.body, {
    headers: {
      "Content-Type": contentTypeFor(note.fileType),
      "Content-Disposition": "inline",
      "Cache-Control": "private, max-age=3600",
    },
  });
}
