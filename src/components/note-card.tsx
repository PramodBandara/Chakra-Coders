"use client";

import Link from "next/link";
import { useState } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { RatingBadge } from "@/components/rating-badge";
import { SignInButton } from "@/components/sign-in-button";
import { useAuth } from "@/components/auth-provider";
import { useLanguage } from "@/components/language-provider";
import { formatFirebaseError } from "@/lib/errors";
import { dateLocale, subjectLabel } from "@/lib/messages";
import { noteTitle, saveNote, unsaveNote } from "@/lib/notes";
import type { Note } from "@/lib/types";

export function NoteCard({
  note,
  isSaved = false,
  saveStatusLoading = false,
  onSavedChange,
}: {
  note: Note;
  isSaved?: boolean;
  saveStatusLoading?: boolean;
  onSavedChange?: (noteId: string, saved: boolean) => void;
}) {
  const { user } = useAuth();
  const { locale, t } = useLanguage();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const title = noteTitle(note);

  function toggleSaved() {
    setSaving(true);
    setSaveError(null);
    void (isSaved ? unsaveNote(note.id) : saveNote(note.id))
      .then(() => onSavedChange?.(note.id, !isSaved))
      .catch((error: unknown) => setSaveError(formatFirebaseError(error)))
      .finally(() => setSaving(false));
  }

  return (
    <article className="flex h-full flex-col rounded-lg border border-line bg-card p-5 shadow-[0_1px_0_rgba(28,23,18,0.04)]">
      <p className={`text-xs font-medium tracking-wide text-pine ${locale === "en" ? "uppercase" : ""}`}>{subjectLabel(locale, note.subject)}</p>
      <h2 className="mt-3 font-serif text-2xl leading-tight text-ink">
        <Link href={`/notes/${note.id}`} className="hover:text-pine">
          {title}
        </Link>
      </h2>
      <p className="mt-3 line-clamp-2 text-sm leading-6 text-ink/75">{note.summary || note.description}</p>
      {note.tags.length > 0 ? (
        <ul className="mt-4 flex flex-wrap gap-2">
          {note.tags.map((tag) => (
            <li key={tag} className="rounded-full bg-paper px-2.5 py-1 text-xs text-muted">
              {tag}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-auto pt-5">
        <div className="flex flex-wrap items-center gap-2">
          <RatingBadge average={note.avgRating} count={note.ratingCount} />
          <p className="text-xs text-muted">
            {note.ratingCount > 0 ? t.ratings(note.ratingCount) : t.noRatings}
          </p>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-xs text-muted">
            {note.createdAt
              ? note.createdAt.toLocaleDateString(dateLocale(locale), { day: "numeric", month: "short", year: "numeric" })
              : t.undated}
          </p>
          <div className="flex items-center gap-2">
            {user ? (
              <button
                type="button"
                className={`btn btn-quiet px-2 text-xs ${isSaved ? "text-pine" : ""}`}
                aria-pressed={isSaved}
                disabled={saving || saveStatusLoading}
                onClick={toggleSaved}
              >
                {isSaved ? <BookmarkCheck aria-hidden="true" className="size-4" /> : <Bookmark aria-hidden="true" className="size-4" />}
                {saving ? t.savingNote : isSaved ? t.removeSavedNote : t.saveNote}
              </button>
            ) : (
              <SignInButton label={t.signInToSave} className="btn btn-quiet px-2 text-xs" />
            )}
            <Link href={`/notes/${note.id}`} className="text-sm font-medium text-pine hover:text-pine-dark">
              {t.openNote}
            </Link>
          </div>
        </div>
        {saveError ? <p role="alert" className="mt-2 text-xs text-clay">{saveError}</p> : null}
      </div>
    </article>
  );
}
