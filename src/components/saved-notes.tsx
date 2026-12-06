"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { NoteCard } from "@/components/note-card";
import { SetupPanel } from "@/components/setup-panel";
import { SignInButton } from "@/components/sign-in-button";
import { useAuth } from "@/components/auth-provider";
import { formatFirebaseError } from "@/lib/errors";
import { listSavedNotes, type LibraryNote } from "@/lib/notes";

export function SavedNotes() {
  const { configured, loading, user } = useAuth();
  const [result, setResult] = useState<{ uid: string; notes: LibraryNote[]; error: string | null } | null>(null);

  useEffect(() => {
    if (!user) return;
    const uid = user.uid;
    let cancelled = false;
    void listSavedNotes()
      .then((notes) => {
        if (!cancelled) setResult({ uid, notes, error: null });
      })
      .catch((loadError: unknown) => {
        if (!cancelled) setResult({ uid, notes: [], error: formatFirebaseError(loadError) });
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (!configured) return <SetupPanel />;
  if (loading) return <p className="text-sm text-muted">Checking session…</p>;
  if (!user) {
    return (
      <section className="rounded-lg border border-line bg-card p-6">
        <h1 className="font-serif text-3xl">Sign in to see your saved notes.</h1>
        <p className="mt-2 text-sm text-muted">Save notes from the library and they will be collected here.</p>
        <div className="mt-5">
          <SignInButton />
        </div>
      </section>
    );
  }

  const notes = result?.uid === user.uid ? result.notes : [];
  const error = result?.uid === user.uid ? result.error : null;
  const notesLoading = result?.uid !== user.uid;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium tracking-[0.16em] text-pine uppercase">Your collection</p>
          <h1 className="mt-2 font-serif text-3xl tracking-tight sm:text-4xl">Saved notes</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            Notes you save from the library are kept here for easy access.
          </p>
        </div>
        <Link href="/" className="btn btn-primary">
          Browse notes
        </Link>
      </div>

      {error ? <p role="alert" className="mt-5 text-sm text-clay">Could not load your saved notes: {error}</p> : null}
      {notesLoading ? <p className="mt-5 text-sm text-muted">Loading your saved notes…</p> : null}
      {!notesLoading && !error && notes.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-line bg-card px-6 py-10 text-center">
          <h2 className="font-serif text-2xl">No saved notes yet</h2>
          <p className="mt-2 text-sm text-muted">Browse the library and select “Save note” on anything you want to keep.</p>
          <Link href="/" className="btn btn-primary mt-5">
            Explore the library
          </Link>
        </div>
      ) : null}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {notes.map((note) => (
          <NoteCard
            key={note.id}
            note={note}
            isSaved
            onSavedChange={(noteId, isSaved) => {
              if (!isSaved) {
                setResult((current) =>
                  current?.uid === user.uid
                    ? { ...current, notes: current.notes.filter((savedNote) => savedNote.id !== noteId) }
                    : current,
                );
              }
            }}
          />
        ))}
      </div>
    </div>
  );
}
