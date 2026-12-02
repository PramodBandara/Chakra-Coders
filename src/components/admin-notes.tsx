"use client";

import { useEffect, useState } from "react";
import { StatusBadge } from "@/components/status-badge";
import { useAuth } from "@/components/auth-provider";
import { formatFirebaseError } from "@/lib/errors";
import { deleteNote, listAllNotes, noteTitle, type PendingNote } from "@/lib/notes";

export function AdminNotes() {
  const { user, role } = useAuth();
  const [notes, setNotes] = useState<PendingNote[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (!user || role !== "admin") return;
    let cancelled = false;
    void listAllNotes()
      .then((next) => {
        if (!cancelled) setNotes(next);
      })
      .catch((loadError: unknown) => {
        if (!cancelled) {
          setNotes([]);
          setError(formatFirebaseError(loadError));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [user, role]);

  if (role !== "admin") return null;

  return (
    <section className="grid gap-4">
      <div>
        <h2 className="font-serif text-3xl">All notes</h2>
        <p className="mt-1 text-sm text-muted">Delete a note whether it is pending, approved, or declined.</p>
      </div>
      {error ? <p className="text-sm text-clay">{error}</p> : null}
      {notes === null ? <p className="text-sm text-muted">Loading every note…</p> : null}
      {notes?.length === 0 ? <p className="text-sm text-muted">No notes yet.</p> : null}
      {notes?.map((note) => (
        <article key={note.id} className="rounded-lg border border-line bg-card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-serif text-2xl">{noteTitle(note)}</h3>
                <StatusBadge status={note.status} />
              </div>
              <p className="mt-1 text-sm text-muted">
                {note.subject} · {note.uploaderName}
                {note.uploaderEmail ? ` · ${note.uploaderEmail}` : ""}
              </p>
            </div>
            <button
              type="button"
              className="btn btn-danger"
              disabled={busyId === note.id}
              onClick={() => {
                if (!window.confirm(`Delete “${noteTitle(note)}”? This cannot be undone.`)) return;
                setBusyId(note.id);
                void deleteNote(note.id)
                  .then(() => setNotes((current) => (current ?? []).filter((item) => item.id !== note.id)))
                  .catch((deleteError: unknown) => setError(formatFirebaseError(deleteError)))
                  .finally(() => setBusyId(null));
              }}
            >
              {busyId === note.id ? "Deleting…" : "Delete"}
            </button>
          </div>
        </article>
      ))}
    </section>
  );
}
