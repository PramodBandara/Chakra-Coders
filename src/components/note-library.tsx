"use client";

import { useEffect, useMemo, useState } from "react";
import { NoteCard } from "@/components/note-card";
import { SetupPanel } from "@/components/setup-panel";
import { useAuth } from "@/components/auth-provider";
import { useLanguage } from "@/components/language-provider";
import { subjectLabel } from "@/lib/messages";
import { SUBJECTS } from "@/lib/constants";
import { formatFirebaseError } from "@/lib/errors";
import { listApprovedNotes, listSavedNotes, type LibraryNote } from "@/lib/notes";

const INITIAL_VISIBLE_NOTES = 6;
const LOAD_MORE_NOTES = 18;

export function NoteLibrary() {
  const { configured, user } = useAuth();
  const { locale, t } = useLanguage();
  const [notes, setNotes] = useState<LibraryNote[]>([]);
  const [subject, setSubject] = useState("all");
  const [tag, setTag] = useState("");
  const [sort, setSort] = useState<"rating" | "date">("rating");
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_NOTES);
  const [loading, setLoading] = useState(configured);
  const [error, setError] = useState<string | null>(null);
  const [savedResult, setSavedResult] = useState<{
    uid: string;
    ids: string[];
    error: string | null;
  } | null>(null);

  useEffect(() => {
    if (!configured) return;
    let cancelled = false;
    void listApprovedNotes()
      .then((next) => {
        if (!cancelled) setNotes(next);
      })
      .catch((loadError: unknown) => {
        if (!cancelled) setError(formatFirebaseError(loadError));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [configured, user]);

  useEffect(() => {
    if (!user) return;
    const uid = user.uid;
    let cancelled = false;
    void listSavedNotes()
      .then((savedNotes) => {
        if (!cancelled) setSavedResult({ uid, ids: savedNotes.map((note) => note.id), error: null });
      })
      .catch((loadError: unknown) => {
        if (!cancelled) setSavedResult({ uid, ids: [], error: formatFirebaseError(loadError) });
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const visible = useMemo(() => {
    const needle = tag.trim().toLowerCase();
    return notes
      .filter((note) => {
        if (subject !== "all" && note.subject !== subject) return false;
        if (!needle) return true;
        const haystack = [note.subject, note.lessonName, note.description, note.summary, note.searchText, ...note.tags]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return haystack.includes(needle);
      })
      .sort((a, b) => {
        if (sort === "date") {
          if (!a.createdAt) return b.createdAt ? 1 : 0;
          if (!b.createdAt) return -1;
          return b.createdAt.getTime() - a.createdAt.getTime();
        }
        return b.score - a.score || (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0);
      });
  }, [notes, sort, subject, tag]);

  function handleSavedChange(noteId: string, isSaved: boolean) {
    if (!user) return;
    setSavedResult((current) => {
      const currentIds = current?.uid === user.uid ? current.ids : [];
      const ids = isSaved
        ? Array.from(new Set([...currentIds, noteId]))
        : currentIds.filter((id) => id !== noteId);
      return { uid: user.uid, ids, error: null };
    });
  }

  if (!configured) return <SetupPanel />;

  const savedForUser = user && savedResult?.uid === user.uid ? savedResult : null;
  const savedIds = savedForUser?.ids ?? [];
  const savedError = savedForUser?.error ?? null;
  const savedLoading = Boolean(user) && !savedForUser;

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="flex-1 text-sm">
          <span className="label">{t.subject}</span>
          <select
            className="field"
            value={subject}
            onChange={(event) => {
              setSubject(event.target.value);
              setVisibleCount(INITIAL_VISIBLE_NOTES);
            }}
          >
            <option value="all">{t.allSubjects}</option>
            {SUBJECTS.map((item) => (
              <option key={item} value={item}>
                {subjectLabel(locale, item)}
              </option>
            ))}
          </select>
        </label>
        <label className="flex-1 text-sm">
          <span className="label">{t.search}</span>
          <input
            className="field"
            value={tag}
            placeholder={t.searchPlaceholder}
            onChange={(event) => {
              setTag(event.target.value);
              setVisibleCount(INITIAL_VISIBLE_NOTES);
            }}
          />
        </label>
        <label className="flex-1 text-sm">
          <span className="label">{t.sortBy}</span>
          <select
            className="field"
            value={sort}
            onChange={(event) => {
              setSort(event.target.value === "date" ? "date" : "rating");
              setVisibleCount(INITIAL_VISIBLE_NOTES);
            }}
          >
            <option value="rating">{t.highestRated}</option>
            <option value="date">{t.newestFirst}</option>
          </select>
        </label>
      </div>

      <p className="mt-4 text-sm text-muted">
        {loading ? t.loadingNotes : t.approvedNotes(visible.length)}
        {" · "}
        {t.sortedBy(sort)}
      </p>

      {error ? <p className="mt-4 rounded-2xl bg-clay/10 px-4 py-3 text-sm text-clay">{error}</p> : null}
      {savedError ? (
        <p role="alert" className="mt-4 rounded-2xl bg-clay/10 px-4 py-3 text-sm text-clay">
          Could not load your saved-note status: {savedError}
        </p>
      ) : null}

      {!loading && !error && visible.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-line bg-card px-6 py-12 text-center">
          <h2 className="font-serif text-2xl">{t.noNotesTitle}</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">{t.noNotesBody}</p>
        </div>
      ) : null}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.slice(0, visibleCount).map((note) => (
          <NoteCard
            key={note.id}
            note={note}
            isSaved={savedIds.includes(note.id)}
            saveStatusLoading={savedLoading}
            onSavedChange={handleSavedChange}
          />
        ))}
      </div>

      {visibleCount < visible.length ? (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setVisibleCount((count) => count + LOAD_MORE_NOTES)}
          >
            Load more notes
          </button>
        </div>
      ) : null}
    </div>
  );
}
