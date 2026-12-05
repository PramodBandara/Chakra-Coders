"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/components/language-provider";
import { formatFirebaseError } from "@/lib/errors";
import { LOCALES, type Locale } from "@/lib/messages";
import { summarizeNote } from "@/lib/notes";

const LABELS: Record<Locale, string> = {
  en: "English",
  si: "සිංහල",
  ta: "தமிழ்",
};

const SCRIPT: Record<Locale, string> = {
  en: "font-sans",
  si: "[font-family:var(--font-sinhala),sans-serif]",
  ta: "[font-family:var(--font-tamil),sans-serif]",
};

export function NoteSummary({ noteId, signedIn }: { noteId: string; signedIn: boolean }) {
  const { locale } = useLanguage();
  const [language, setLanguage] = useState<Locale>(locale);

  useEffect(() => {
    setLanguage(locale);
  }, [locale]);
  const [summaries, setSummaries] = useState<Partial<Record<Locale, string>>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const summary = summaries[language];

  async function summarize() {
    setLoading(true);
    setError(null);
    try {
      const next = await summarizeNote(noteId, language);
      setSummaries((current) => ({ ...current, [language]: next }));
    } catch (summarizeError: unknown) {
      setError(formatFirebaseError(summarizeError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mt-8 border-t border-line pt-6">
      <h2 className="font-serif text-2xl">Summarize</h2>
      <p className="mt-1 text-sm text-muted">Choose a language, then Gemini writes a summary of this note.</p>
      <div role="group" aria-label="Summary language" className="mt-4 inline-flex items-center rounded-full bg-sidebar p-1 ring-1 ring-line/80">
        {LOCALES.map((item) => {
          const active = item === language;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={active}
              className={`rounded-full px-3.5 py-1.5 text-sm leading-none outline-none transition ${SCRIPT[item]} ${
                active ? "bg-action font-medium text-action-foreground" : "text-muted hover:text-ink"
              }`}
              onClick={() => setLanguage(item)}
            >
              {LABELS[item]}
            </button>
          );
        })}
      </div>
      <div className="mt-4">
        {signedIn ? (
          <button type="button" className="btn btn-primary" disabled={loading} onClick={() => void summarize()}>
            {loading ? "Summarizing…" : "Summarize"}
          </button>
        ) : (
          <p className="text-sm text-muted">Sign in to summarize this note.</p>
        )}
      </div>
      {error ? <p className="mt-3 text-sm text-clay">{error}</p> : null}
      {summary ? (
        <div className={`mt-4 max-w-2xl whitespace-pre-wrap text-base leading-7 text-ink ${SCRIPT[language]}`}>{summary}</div>
      ) : null}
    </section>
  );
}
