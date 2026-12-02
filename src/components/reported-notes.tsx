"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { isStaffRole } from "@/lib/constants";
import { formatFirebaseError } from "@/lib/errors";
import { deleteNote, dismissReport, listReports, type NoteReport } from "@/lib/notes";

export function ReportedNotes() {
  const { user, role } = useAuth();
  const [reports, setReports] = useState<NoteReport[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !isStaffRole(role)) return;
    let cancelled = false;
    void listReports()
      .then((next) => {
        if (!cancelled) setReports(next);
      })
      .catch((loadError: unknown) => {
        if (!cancelled) {
          setReports([]);
          setError(formatFirebaseError(loadError));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [user, role]);

  if (!isStaffRole(role)) return null;

  function closeReport(reportId: string) {
    setBusyId(reportId);
    void dismissReport(reportId)
      .then(() => setReports((current) => (current ?? []).filter((item) => item.id !== reportId)))
      .catch((dismissError: unknown) => setError(formatFirebaseError(dismissError)))
      .finally(() => setBusyId(null));
  }

  return (
    <section className="grid gap-4">
      <div>
        <h2 className="font-serif text-3xl">Reported</h2>
        <p className="mt-1 text-sm text-muted">
          {reports === null ? "Loading reports…" : `${reports.length} open ${reports.length === 1 ? "report" : "reports"}`}
        </p>
      </div>
      {error ? <p className="text-sm text-clay">{error}</p> : null}
      {reports?.length === 0 ? (
        <p className="rounded-lg border border-dashed border-line bg-card px-6 py-8 text-sm text-muted">No open reports.</p>
      ) : null}
      {reports?.map((report) => (
        <article key={report.id} className="rounded-lg border border-line bg-card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-serif text-2xl">{report.noteTitle}</h3>
              <p className="mt-1 text-sm text-muted">
                {report.subject ? `${report.subject} · ` : ""}
                {report.reporterName}
                {report.reporterEmail ? ` · ${report.reporterEmail}` : ""}
              </p>
            </div>
            {report.status ? (
              <Link href={`/notes/${report.noteId}`} className="text-sm font-medium text-pine">
                Open note
              </Link>
            ) : (
              <p className="text-sm text-muted">Note removed</p>
            )}
          </div>
          <p className="mt-3 text-sm font-medium text-ink">{report.reason}</p>
          {report.detail ? <p className="mt-1 text-sm leading-6 text-ink/80">{report.detail}</p> : null}
          <p className="mt-2 text-xs text-muted">
            {new Date(report.createdAt).toLocaleString(undefined, {
              day: "numeric",
              month: "short",
              year: "numeric",
              hour: "numeric",
              minute: "2-digit",
            })}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="btn btn-quiet" disabled={busyId === report.id} onClick={() => closeReport(report.id)}>
              Dismiss
            </button>
            {role === "admin" && report.status ? (
              <button
                type="button"
                className="btn btn-danger"
                disabled={busyId === report.id}
                onClick={() => {
                  if (!window.confirm(`Delete “${report.noteTitle}”? This cannot be undone.`)) return;
                  setBusyId(report.id);
                  void deleteNote(report.noteId)
                    .then(() => setReports((current) => (current ?? []).filter((item) => item.noteId !== report.noteId)))
                    .catch((deleteError: unknown) => setError(formatFirebaseError(deleteError)))
                    .finally(() => setBusyId(null));
                }}
              >
                Delete note
              </button>
            ) : null}
          </div>
        </article>
      ))}
    </section>
  );
}
