"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { NoteSummary } from "@/components/note-summary";
import { PracticeQuiz } from "@/components/practice-quiz";
import { RatingBadge } from "@/components/rating-badge";
import { SetupPanel } from "@/components/setup-panel";
import { StatusBadge } from "@/components/status-badge";
import { useAuth } from "@/components/auth-provider";
import { isStaffRole, REPORT_REASONS } from "@/lib/constants";
import { formatFirebaseError } from "@/lib/errors";
import { getNote, noteTitle, rateNote, reportNote } from "@/lib/notes";
import type { Note } from "@/lib/types";

export function NoteDetail({ id }: { id: string }) {
  const { configured, loading, user, role } = useAuth();
  const [result, setResult] = useState<{ id: string; note: Note | null; myRating: number | null; reported: boolean; error: string | null } | null>(null);
  const [ratingError, setRatingError] = useState<string | null>(null);
  const [savingScore, setSavingScore] = useState<number | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState<string>(REPORT_REASONS[0]);
  const [reportDetail, setReportDetail] = useState("");
  const [reportError, setReportError] = useState<string | null>(null);
  const [reporting, setReporting] = useState(false);

  useEffect(() => {
    if (!configured || loading) return;
    let cancelled = false;
    void getNote(id)
      .then((next) => {
        if (cancelled) return;
        if (!next) {
          setResult({ id, note: null, myRating: null, reported: false, error: "This note is not in the library." });
          return;
        }
        const canReadPrivate = next.note.status === "approved" || user?.uid === next.note.uploaderId || isStaffRole(role);
        if (!canReadPrivate) {
          setResult({ id, note: null, myRating: null, reported: false, error: "This note is not public yet." });
          return;
        }
        setResult({ id, note: next.note, myRating: next.myRating, reported: next.reported, error: null });
      })
      .catch((loadError: unknown) => {
        if (!cancelled) setResult({ id, note: null, myRating: null, reported: false, error: formatFirebaseError(loadError) });
      });
    return () => {
      cancelled = true;
    };
  }, [configured, id, loading, role, user]);

  const note = result?.id === id ? result.note : null;
  const error = result?.id === id ? result.error : null;
  const noteLoading = configured && (loading || result?.id !== id);

  if (!configured) return <SetupPanel />;
  if (noteLoading) return <p className="text-sm text-muted">Loading note…</p>;
  if (error || !note) {
    return (
      <section className="rounded-lg border border-line bg-card p-6">
        <h1 className="font-serif text-3xl">{error ?? "This note is not available."}</h1>
        <Link href="/" className="mt-4 inline-block text-sm font-medium text-pine">
          Back to the library
        </Link>
      </section>
    );
  }

  const title = noteTitle(note);
  const canRate = Boolean(user) && note.status === "approved";

  async function choose(score: number) {
    setSavingScore(score);
    setRatingError(null);
    try {
      const next = await rateNote(note!.id, score);
      setResult({ id, note: next.note, myRating: next.myRating, reported: result?.reported ?? false, error: null });
    } catch (rateError: unknown) {
      setRatingError(rateError instanceof Error ? rateError.message : "Could not save the rating.");
    } finally {
      setSavingScore(null);
    }
  }

  return (
    <article className="rounded-lg border border-line bg-card p-6 sm:p-8">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-xs font-medium tracking-wide text-pine uppercase">{note.subject}</p>
        {note.status !== "approved" ? <StatusBadge status={note.status} /> : null}
      </div>
      <h1 className="mt-3 font-serif text-4xl tracking-tight">{title}</h1>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <RatingBadge average={note.avgRating} count={note.ratingCount} />
        <p className="text-sm text-muted">
          {note.ratingCount > 0 ? `${note.ratingCount} ${note.ratingCount === 1 ? "rating" : "ratings"}` : "No ratings yet"}
        </p>
      </div>
      {note.status === "approved" ? (
        <div className="mt-4">
          <p className="text-sm font-medium">Rate this note, 0–10</p>
          {canRate ? (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {Array.from({ length: 11 }, (_, score) => (
                <button
                  key={score}
                  type="button"
                  className={`h-9 w-9 rounded-md text-sm tabular-nums ${
                    result?.myRating === score ? "bg-[#f5c518] font-semibold text-black" : "bg-[#f7f7f5] text-ink hover:bg-[#ececec]"
                  }`}
                  disabled={savingScore !== null}
                  onClick={() => void choose(score)}
                >
                  {score}
                </button>
              ))}
            </div>
          ) : (
            <p className="mt-1 text-sm text-muted">Sign in to rate this note.</p>
          )}
          {ratingError ? <p className="mt-2 text-sm text-clay">{ratingError}</p> : null}
        </div>
      ) : null}
      <p className="mt-4 max-w-2xl text-base leading-7 text-ink/80">{note.description}</p>
      {note.tags.length > 0 ? (
        <ul className="mt-4 flex flex-wrap gap-2">
          {note.tags.map((tag) => (
            <li key={tag} className="rounded-full bg-paper px-2.5 py-1 text-xs text-muted">
              {tag}
            </li>
          ))}
        </ul>
      ) : null}
      {note.status === "declined" && note.declineReason ? (
        <p className="mt-4 text-sm text-clay">Declined: {note.declineReason}</p>
      ) : null}

      {note.status === "approved" && user && user.uid !== note.uploaderId ? (
        <div className="mt-6 border-t border-line pt-4">
          {result?.reported ? (
            <p className="text-sm text-muted">You reported this note. An admin can see it in the reported section.</p>
          ) : (
            <>
              <button type="button" className="btn btn-warn" onClick={() => setReportOpen((open) => !open)}>
                {reportOpen ? "Close report" : "Report note"}
              </button>
              {reportOpen ? (
                <form
                  className="mt-3 grid max-w-lg gap-3"
                  onSubmit={(event) => {
                    event.preventDefault();
                    setReporting(true);
                    setReportError(null);
                    void reportNote(note.id, reportReason, reportDetail)
                      .then(() => {
                        setResult((current) => (current ? { ...current, reported: true } : current));
                        setReportOpen(false);
                      })
                      .catch((submitError: unknown) => setReportError(formatFirebaseError(submitError)))
                      .finally(() => setReporting(false));
                  }}
                >
                  <label>
                    <span className="label">Reason</span>
                    <select className="field" value={reportReason} onChange={(event) => setReportReason(event.target.value)}>
                      {REPORT_REASONS.map((reason) => (
                        <option key={reason} value={reason}>
                          {reason}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span className="label">Detail</span>
                    <input
                      className="field"
                      value={reportDetail}
                      maxLength={300}
                      placeholder="Optional"
                      onChange={(event) => setReportDetail(event.target.value)}
                    />
                  </label>
                  {reportError ? <p className="text-sm text-clay">{reportError}</p> : null}
                  <button type="submit" className="btn btn-danger w-fit" disabled={reporting}>
                    {reporting ? "Sending…" : "Send report"}
                  </button>
                </form>
              ) : null}
            </>
          )}
        </div>
      ) : null}
      {note.status === "approved" && !user ? <p className="mt-6 text-sm text-muted">Sign in to report this note.</p> : null}

      <NoteSummary noteId={note.id} signedIn={Boolean(user)} />

      {note.status === "approved" ? <PracticeQuiz noteId={note.id} signedIn={Boolean(user)} /> : null}

      <div className="mt-6">
        {note.fileType === "pdf" ? (
          <a className="btn btn-primary" href={note.fileUrl} target="_blank" rel="noreferrer">
            Open PDF
          </a>
        ) : (
          <img
            src={note.fileUrl}
            alt={title}
            className="h-auto max-h-[70vh] w-full rounded-2xl border border-line object-contain"
          />
        )}
      </div>
    </article>
  );
}
