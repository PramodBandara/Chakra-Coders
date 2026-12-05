"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { SignInButton } from "@/components/sign-in-button";
import { SetupPanel } from "@/components/setup-panel";
import { SUBJECTS } from "@/lib/constants";
import { formatFirebaseError } from "@/lib/errors";
import { createNote, noteTitle, resubmitNote } from "@/lib/notes";
import type { Note } from "@/lib/types";

const THANKS_KEY = "al-notes-upload-thanks";

export function UploadForm({ existing }: { existing?: Note }) {
  const router = useRouter();
  const { configured, loading, user } = useAuth();
  const [subject, setSubject] = useState(existing?.subject ?? "");
  const [lessonName, setLessonName] = useState(existing?.lessonName ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [tags, setTags] = useState(existing?.tags.join(", ") ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [pending, setPending] = useState(false);
  const [thanks, setThanks] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (sessionStorage.getItem(THANKS_KEY) !== "1") return;
    sessionStorage.removeItem(THANKS_KEY);
    setThanks(true);
  }, []);

  useEffect(() => {
    if (!thanks) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setThanks(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [thanks]);

  const thanksDialog = thanks ? (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 px-4" role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="upload-thanks-title"
        className="w-full max-w-md rounded-2xl border border-line bg-card p-8 text-ink shadow-xl"
      >
        <p className="text-xs font-medium tracking-[0.16em] text-pine uppercase">Upload received</p>
        <h2 id="upload-thanks-title" className="mt-3 font-serif text-4xl leading-tight">
          Thank you for sharing your knowledge with us.
        </h2>
        <p className="mt-3 text-sm leading-6 text-muted">A moderator will look over the note before it joins the library.</p>
        <button type="button" className="btn btn-primary mt-6" autoFocus onClick={() => setThanks(false)}>
          Done
        </button>
      </div>
    </div>
  ) : null;

  if (!configured) return <SetupPanel />;
  if (loading) return <p className="text-sm text-muted">Checking session…</p>;
  if (!user) {
    return (
      <>
        {thanksDialog}
        <section className="rounded-lg border border-line bg-card p-6">
        <h2 className="font-serif text-3xl">Sign in to upload notes.</h2>
        <p className="mt-2 max-w-lg text-sm leading-6 text-muted">
          Google accounts start as students. A moderator reviews each file before it appears in the library.
        </p>
        <div className="mt-5">
          <SignInButton />
        </div>
      </section>
      </>
    );
  }

  return (
    <>
    {thanksDialog}
    <form
      className="rounded-lg border border-line bg-card p-6 sm:p-8"
      onSubmit={(event) => {
        event.preventDefault();
        setPending(true);
        setError(null);
        const input = { subject, lessonName, description, tags, file };
        const action = existing ? resubmitNote(user.uid, existing, input) : createNote(user.uid, input);
        void action
          .then(() => {
            if (existing) {
              router.push("/dashboard");
              return;
            }
            sessionStorage.setItem(THANKS_KEY, "1");
            window.location.assign("/upload");
          })
          .catch((submitError: unknown) => {
            setError(formatFirebaseError(submitError));
            setPending(false);
          });
      }}
    >
      <div className="grid gap-5">
        <label>
          <span className="label">Subject</span>
          <select className="field" required value={subject} onChange={(event) => setSubject(event.target.value)}>
            <option value="">Choose a subject</option>
            {SUBJECTS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="label">Lesson name</span>
          <input
            className="field"
            value={lessonName}
            maxLength={120}
            placeholder="Optional, for example Circular motion"
            onChange={(event) => setLessonName(event.target.value)}
          />
        </label>

        <label>
          <span className="label">Description</span>
          <textarea
            className="field min-h-32 resize-y"
            required
            maxLength={1000}
            value={description}
            placeholder="What does this note cover, and who is it for?"
            onChange={(event) => setDescription(event.target.value)}
          />
        </label>

        <label>
          <span className="label">Tags</span>
          <input
            className="field"
            value={tags}
            placeholder="Comma separated, up to 8"
            onChange={(event) => setTags(event.target.value)}
          />
        </label>

        <label>
          <span className="label">{existing ? "Replace file" : "File"}</span>
          <input
            className="field file:mr-3 file:rounded-full file:border-0 file:bg-pine file:px-3 file:py-1.5 file:text-sm file:text-paper"
            type="file"
            accept="application/pdf,image/jpeg,image/png,.pdf,.jpg,.jpeg,.png"
            required={!existing}
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          />
          <span className="mt-2 block text-xs leading-5 text-muted">PDF, JPEG, or PNG. 10 MB maximum. Five new uploads per day.</span>
        </label>
      </div>

      {error ? <p className="mt-4 text-sm text-clay">{error}</p> : null}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {pending ? "Uploading…" : existing ? "Resubmit for review" : "Upload"}
        </button>
        <p className="text-sm text-muted">
          {existing ? `${noteTitle(existing)} returns to the review queue.` : "The note stays pending until it is accepted."}
        </p>
      </div>
    </form>
    </>
  );
}
