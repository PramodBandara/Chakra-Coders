"use client";

import Link from "next/link";
import { RatingBadge } from "@/components/rating-badge";
import { useLanguage } from "@/components/language-provider";
import { dateLocale, subjectLabel } from "@/lib/messages";
import { noteTitle } from "@/lib/notes";
import type { Note } from "@/lib/types";

export function NoteCard({ note }: { note: Note }) {
  const { locale, t } = useLanguage();
  const title = noteTitle(note);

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
          <Link href={`/notes/${note.id}`} className="text-sm font-medium text-pine hover:text-pine-dark">
            {t.openNote}
          </Link>
        </div>
      </div>
    </article>
  );
}
