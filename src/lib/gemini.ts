import { MAX_DESCRIPTION_LENGTH, MAX_LESSON_NAME_LENGTH, SUBJECTS } from "@/lib/constants";
import { parseTags } from "@/lib/validation";
import type { AiFlag, AiFlagKind, QuizQuestion } from "@/lib/types";

const MODELS = [
  "gemini-3.5-flash",
  process.env.GEMINI_MODEL?.trim() || "",
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
].filter((model, index, all) => model && all.indexOf(model) === index);

const FLAG_KINDS = new Set<AiFlagKind>(["blurry", "wrong-subject", "off-topic", "inappropriate"]);

export type NoteSuggestion = {
  subject: string;
  lessonName: string;
  description: string;
  tags: string;
};

export type NoteScreen = {
  summary: string | null;
  searchText: string | null;
  aiFlags: AiFlag[];
};

export function isGeminiConfigured() {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

function clip(value: unknown, max: number) {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";
}

function parseModelJson(text: string) {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  return JSON.parse(fenced?.[1] ?? trimmed) as unknown;
}

function apiMessage(body: string) {
  try {
    const parsed = JSON.parse(body) as { error?: { message?: string } };
    return (parsed.error?.message || body).replace(/\s+/g, " ").slice(0, 240);
  } catch {
    return body.replace(/\s+/g, " ").slice(0, 240);
  }
}

function failureMessage(failures: string[]) {
  const text = failures.join(" ");
  if (/API key not valid|API_KEY_INVALID|permission denied|unregistered callers/i.test(text)) {
    return "The Gemini API key was rejected. Check GEMINI_API_KEY in .env.local.";
  }
  if (/high demand|UNAVAILABLE|overloaded|resource exhausted/i.test(text)) {
    return "Gemini is busy right now. Try again in a moment.";
  }
  if (/timed out|timeout/i.test(text)) {
    return "Gemini took too long. Try again.";
  }
  return "Gemini could not read this file.";
}

async function postModel(
  model: string,
  parts: Array<Record<string, unknown>>,
  thinking: boolean,
  stream: boolean,
  signal: AbortSignal,
  temperature = 0.2,
) {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) throw new Error("Gemini is not configured.");
  const generationConfig: Record<string, unknown> = {
    temperature,
    maxOutputTokens: 4096,
    responseMimeType: "application/json",
  };
  if (thinking) generationConfig.thinkingConfig = { thinkingBudget: 0 };
  const action = stream ? "streamGenerateContent?alt=sse" : "generateContent";
  return fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:${action}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": key,
    },
    body: JSON.stringify({
      contents: [{ role: "user", parts }],
      generationConfig,
    }),
    signal,
  });
}

async function generate(parts: Array<Record<string, unknown>>) {
  const failures: string[] = [];
  for (const model of MODELS) {
    for (const thinking of [true, false]) {
      try {
        const response = await postModel(model, parts, thinking, false, AbortSignal.timeout(45_000));
        if (response.ok) {
          const body = (await response.json()) as {
            candidates?: Array<{ content?: { parts?: Array<{ text?: string; thought?: boolean }> } }>;
          };
          const text =
            body.candidates?.[0]?.content?.parts
              ?.filter((part) => !part.thought)
              .map((part) => part.text ?? "")
              .join("") ?? "";
          if (!text) {
            failures.push("The model returned an empty answer.");
            break;
          }
          return parseModelJson(text);
        }
        const detail = apiMessage(await response.text());
        console.error("Gemini request failed", model, response.status, detail);
        failures.push(detail);
        if (thinking && response.status === 400) continue;
        break;
      } catch (error) {
        if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) {
          failures.push("The model timed out.");
          break;
        }
        throw error;
      }
    }
  }
  throw new Error(failureMessage(failures));
}

function filePart(bytes: Uint8Array, mime: string) {
  const data = Buffer.from(bytes).toString("base64");
  return {
    inlineData: {
      mimeType: mime,
      data,
    },
  };
}

export async function suggestNoteFields(bytes: Uint8Array, mime: string): Promise<NoteSuggestion> {
  const subjects = SUBJECTS.join(", ");
  const raw = await generate([
    {
      text: [
        "Read these Advanced Level school notes.",
        `Return JSON with subject, lessonName, description, and tags.`,
        `subject must be exactly one of: ${subjects}. Use an empty string if none fit.`,
        "lessonName is a short lesson title, or empty.",
        "description is one or two sentences a student would write, under 400 characters.",
        "tags is an array of up to 8 short topic words.",
        "These are suggestions. If the file is unreadable, return empty strings and an empty tags array.",
      ].join(" "),
    },
    filePart(bytes, mime),
  ]);
  const record = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const subjectText = clip(record.subject, 80);
  const subject = SUBJECTS.find((item) => item.toLowerCase() === subjectText.toLowerCase()) ?? "";
  const tags = Array.isArray(record.tags) ? record.tags.map((tag) => clip(tag, 24)).filter(Boolean) : [];
  return {
    subject,
    lessonName: clip(record.lessonName, MAX_LESSON_NAME_LENGTH),
    description: clip(record.description, Math.min(400, MAX_DESCRIPTION_LENGTH)),
    tags: parseTags(tags.join(", ")).join(", "),
  };
}

export async function screenNote(input: {
  bytes: Uint8Array;
  mime: string;
  subject: string;
  description: string;
}): Promise<NoteScreen> {
  const raw = await generate([
    {
      text: [
        "You pre-screen Advanced Level school notes for a human moderator.",
        `The student labelled the subject as "${input.subject}" and wrote: "${input.description.slice(0, 500)}".`,
        "Return JSON with summary, searchText, and flags.",
        "summary is two sentences, at most 280 characters, describing what the note covers.",
        "searchText is plain text copied from the note, at most 4000 characters, with no commentary.",
        'flags is an array of objects { kind, reason }. kind is one of "blurry", "wrong-subject", "off-topic", "inappropriate".',
        "Add a flag only when the problem is clear: unreadable images, a file that is obviously a different subject, content that is not study notes, or inappropriate content.",
        "An empty flags array is the normal result. Do not approve or decline the note.",
      ].join(" "),
    },
    filePart(input.bytes, input.mime),
  ]);
  return sanitizeScreen(raw);
}

const SUMMARY_LANGUAGES = {
  en: "English",
  si: "Sinhala",
  ta: "Tamil",
} as const;

export async function summarizeNote(input: {
  title: string;
  subject: string;
  language: keyof typeof SUMMARY_LANGUAGES;
  source?: string;
  bytes?: Uint8Array;
  mime?: string;
}): Promise<string> {
  const parts: Array<Record<string, unknown>> = [
    {
      text: [
        "Summarize this Advanced Level school note for a student.",
        `Subject: ${input.subject}. Title: ${input.title}.`,
        `Write the summary in ${SUMMARY_LANGUAGES[input.language]} only. Do not mix in another language.`,
        "Use only the note. Do not invent facts.",
        "Return JSON { summary }.",
        "summary is 2 to 4 short paragraphs of plain text, covering the main ideas a student should remember.",
        input.source ? `\nNote text:\n${input.source.slice(0, 6000)}` : "",
      ].join("\n"),
    },
  ];
  if (input.bytes && input.mime) parts.push(filePart(input.bytes, input.mime));
  const raw = await generate(parts);
  const record = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const summary = clip(record.summary, 2500);
  if (summary.length < 40) throw new Error("Gemini could not summarize this note.");
  return summary;
}

export async function quizFromNote(input: {
  title: string;
  subject: string;
  language: keyof typeof SUMMARY_LANGUAGES;
  source?: string;
  bytes?: Uint8Array;
  mime?: string;
}): Promise<QuizQuestion[]> {
  const parts: Array<Record<string, unknown>> = [
    {
      text: [
        "Write a short practice quiz for a registered Advanced Level student.",
        `Subject: ${input.subject}. Title: ${input.title}.`,
        `Write every prompt and every choice in ${SUMMARY_LANGUAGES[input.language]} only. Do not mix in another language.`,
        "Use only the attached note. Return JSON { questions: [{ prompt, choices, answer }] }.",
        "Provide 4 questions. Each question has exactly 4 choices. answer is the index of the correct choice, from 0 to 3.",
        "Do not include tricks that are not supported by the note.",
        input.source ? `\nNote text:\n${input.source.slice(0, 6000)}` : "",
      ].join("\n"),
    },
  ];
  if (input.bytes && input.mime) parts.push(filePart(input.bytes, input.mime));
  const raw = await generate(parts);
  const record = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const questions = Array.isArray(record.questions) ? record.questions : [];
  const quiz = questions
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const row = item as Record<string, unknown>;
      const choices = Array.isArray(row.choices) ? row.choices.map((choice) => clip(choice, 160)).filter(Boolean) : [];
      const answer = typeof row.answer === "number" ? row.answer : Number(row.answer);
      if (choices.length !== 4 || !Number.isInteger(answer) || answer < 0 || answer > 3) return null;
      const prompt = clip(row.prompt, 240);
      if (!prompt) return null;
      return { prompt, choices, answer };
    })
    .filter((item): item is QuizQuestion => item !== null)
    .slice(0, 4);
  if (quiz.length < 2) throw new Error("Gemini could not make a quiz from this note.");
  return quiz;
}

export async function* streamQuizFromNote(input: {
  title: string;
  subject: string;
  language: keyof typeof SUMMARY_LANGUAGES;
  source?: string;
  bytes?: Uint8Array;
  mime?: string;
  signal?: AbortSignal;
}): AsyncGenerator<QuizQuestion> {
  if (input.signal?.aborted) return;
  const questions = await quizFromNote(input);
  for (const question of questions) {
    if (input.signal?.aborted) return;
    yield question;
  }
}

function sanitizeScreen(raw: unknown): NoteScreen {
  const record = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const summary = clip(record.summary, 280);
  const searchText = clip(record.searchText, 4000);
  const flags = Array.isArray(record.flags) ? record.flags : [];
  const aiFlags = flags
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const row = item as Record<string, unknown>;
      const kind = clip(row.kind, 40) as AiFlagKind;
      const reason = clip(row.reason, 180);
      if (!FLAG_KINDS.has(kind) || !reason) return null;
      return { kind, reason };
    })
    .filter((item): item is AiFlag => item !== null)
    .slice(0, 4);
  return {
    summary: summary || null,
    searchText: searchText || null,
    aiFlags,
  };
}
