"use client";

import { useEffect, useMemo, useState } from "react";
import { NoteCard } from "@/components/note-card";
import { SetupPanel } from "@/components/setup-panel";
import { useAuth } from "@/components/auth-provider";
import { SUBJECTS } from "@/lib/constants";
import { formatFirebaseError } from "@/lib/errors";
import { listApprovedNotes, type LibraryNote } from "@/lib/notes";

const INITIAL_VISIBLE_NOTES = 6;
const LOAD_MORE_NOTES = 18;

export function NoteLibrary() {
  const { configured, user } = useAuth();
  const [notes, setNotes] = useState<LibraryNote[]>([]);
  const [subject, setSubject] = useState("all");
  const [tag, setTag] = useState("");
  const [sort, setSort] = useState<"rating" | "date">("rating");
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_NOTES);
  const [loading, setLoading] = useState(configured);
  const [error, setError] = useState<string | null>(null);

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

  if (!configured) return <SetupPanel />;

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="flex-1 text-sm">
          <span className="label">Subject</span>
          <select
            className="field"
            value={subject}
            onChange={(event) => {
              setSubject(event.target.value);
              setVisibleCount(INITIAL_VISIBLE_NOTES);
            }}
          >
            <option value="all">All subjects</option>
            {SUBJECTS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="flex-1 text-sm">
          <span className="label">Search</span>
          <input
            className="field"
            value={tag}
            placeholder="Tags or words from the notes"
            onChange={(event) => {
              setTag(event.target.value);
              setVisibleCount(INITIAL_VISIBLE_NOTES);
            }}
          />
        </label>
        <label className="flex-1 text-sm">
          <span className="label">Sort by</span>
          <select
            className="field"
            value={sort}
            onChange={(event) => {
              setSort(event.target.value === "date" ? "date" : "rating");
              setVisibleCount(INITIAL_VISIBLE_NOTES);
            }}
          >
            <option value="rating">Highest rated</option>
            <option value="date">Newest first</option>
          </select>
        </label>
      </div>

      <p className="mt-4 text-sm text-muted">
        {loading ? "Loading approved notes…" : `${visible.length} approved ${visible.length === 1 ? "note" : "notes"}`}
        {" · "}
        Sorted by {sort === "rating" ? "rating" : "date"}
      </p>

      {error ? <p className="mt-4 rounded-2xl bg-clay/10 px-4 py-3 text-sm text-clay">{error}</p> : null}

      {!loading && !error && visible.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-line bg-card px-6 py-12 text-center">
          <h2 className="font-serif text-2xl">No approved notes in this view.</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
            Uploads stay private until an admin or moderator accepts them. The public library only shows approved notes.
          </p>
        </div>
      ) : null}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.slice(0, visibleCount).map((note) => (
          <NoteCard key={note.id} note={note} />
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
