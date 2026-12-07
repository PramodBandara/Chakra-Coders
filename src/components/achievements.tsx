"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { LockKeyhole, Sparkles } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { SetupPanel } from "@/components/setup-panel";
import { SignInButton } from "@/components/sign-in-button";
import { formatFirebaseError } from "@/lib/errors";
import { listMyNotes } from "@/lib/notes";
import type { Note } from "@/lib/types";

const badges = [
  {
    count: 20,
    title: "First Spark",
    image: "/for_20notes.svg",
    description: "Your first sparks of knowledge are lighting up the library. Keep sharing your notes with fellow learners.",
    colors: "from-[#fff2ce] to-[#f5d894]",
    accent: "text-[#95651a]",
  },
  {
    count: 50,
    title: "Quill Keeper",
    image: "/for_50_notes.svg",
    description: "A steady hand and a generous spirit. Your growing collection is helping more students find their way.",
    colors: "from-[#e8f4ff] to-[#b9dcf4]",
    accent: "text-[#286288]",
  },
  {
    count: 100,
    title: "Archive Guardian",
    image: "/for_100_notes.png",
    description: "A century of notes! You are becoming a guardian of the great student archive.",
    colors: "from-[#f1e8ff] to-[#d8c0f1]",
    accent: "text-[#684793]",
  },
  {
    count: 200,
    title: "Grand Curator",
    image: "/for_200_notes.png",
    description: "An extraordinary contribution. Your knowledge has helped shape a whole world of learning.",
    colors: "from-[#ffe5e1] to-[#f6b8ad]",
    accent: "text-[#994c42]",
  },
] as const;

export function Achievements() {
  const { configured, loading, user } = useAuth();
  const [result, setResult] = useState<{ uid: string; notes: Note[]; error: string | null } | null>(null);

  useEffect(() => {
    if (!user) return;
    const uid = user.uid;
    let cancelled = false;
    void listMyNotes(uid)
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
      <section className="rounded-2xl border border-[#e6d7b4] bg-gradient-to-br from-[#fff9ea] to-[#f3e5c7] p-6 text-[#332b20] sm:p-8">
        <p className="text-sm font-semibold tracking-[0.18em] text-[#7d5a1a] uppercase">Your magical milestones</p>
        <h1 className="mt-2 font-serif text-3xl text-[#332b20] sm:text-4xl">Achievements</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-[#625640]">
          Sign in to discover how many notes you have shared and which badges you have earned.
        </p>
        <div className="mt-5">
          <SignInButton />
        </div>
      </section>
    );
  }

  const isLoadingNotes = result?.uid !== user.uid;
  const hasError = result?.uid === user.uid && Boolean(result.error);
  const noteCount = !isLoadingNotes && !hasError ? result.notes.length : 0;
  const nextBadge = hasError ? undefined : badges.find((badge) => noteCount < badge.count);
  const progressTarget = nextBadge?.count ?? badges[badges.length - 1].count;
  const progress = Math.min((noteCount / progressTarget) * 100, 100);

  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden rounded-3xl border border-[#53426d] bg-gradient-to-br from-[#211a36] via-[#382a50] to-[#624568] px-6 py-8 text-[#fff8e9] shadow-lg sm:px-9 sm:py-10">
        <Sparkles aria-hidden="true" className="absolute right-8 top-8 size-8 text-[#f4d28a] opacity-80" />
        <Sparkles aria-hidden="true" className="absolute right-20 top-20 size-4 text-[#f4d28a] opacity-60" />
        <p className="text-xs font-semibold tracking-[0.2em] text-[#f1ce85] uppercase">The enchanted archives</p>
        <h1 className="mt-3 font-serif text-4xl tracking-tight sm:text-5xl">Your achievements</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#eee5f2]">
          Every note you share adds a little more magic to the library. Collect badges as your contribution grows.
        </p>
        <div className="mt-7 max-w-xl rounded-2xl border border-white/15 bg-black/15 p-4 sm:p-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#e2d5e9] uppercase">Your shared notes</p>
              <p className="mt-1 text-3xl font-semibold tabular-nums">
                {isLoadingNotes ? "…" : hasError ? "—" : noteCount}
                <span className="ml-2 text-sm font-normal text-[#e2d5e9]">notes</span>
              </p>
            </div>
            <p className="text-sm text-[#f1ce85]">
              {isLoadingNotes
                ? "Counting your notes…"
                : hasError
                  ? "Count unavailable"
                  : nextBadge
                    ? `${nextBadge.count - noteCount} to ${nextBadge.title}`
                    : "All badges collected!"}
            </p>
          </div>
          {hasError ? (
            <p className="mt-4 text-xs text-[#e2d5e9]">Progress is unavailable until your notes can be loaded.</p>
          ) : (
            <div
              className="mt-4 h-2 overflow-hidden rounded-full bg-white/20"
              role="progressbar"
              aria-label="Progress toward your next achievement"
              aria-valuemin={0}
              aria-valuemax={progressTarget}
              aria-valuenow={Math.min(noteCount, progressTarget)}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#f3cf7c] to-[#fff1be] transition-[width] duration-500"
                style={{ width: `${isLoadingNotes ? 0 : progress}%` }}
              />
            </div>
          )}
          <p className="mt-2 text-xs text-[#e2d5e9]">
            Your uploaded notes count toward these milestones, including notes awaiting review.
          </p>
        </div>
      </section>

      {result?.uid === user.uid && result.error ? (
        <p role="alert" className="rounded-lg border border-clay/30 bg-clay/5 px-4 py-3 text-sm text-clay">
          Could not load your achievements: {result.error}
        </p>
      ) : null}

      <section aria-labelledby="badge-collection-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-pine uppercase">The badge collection</p>
            <h2 id="badge-collection-heading" className="mt-1 font-serif text-2xl sm:text-3xl">
              Four milestones to master
            </h2>
          </div>
          <Link href="/upload" className="btn btn-primary">
            Share a note
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {badges.map((badge) => {
            const unlocked = !isLoadingNotes && !result.error && noteCount >= badge.count;
            return (
              <article
                key={badge.count}
                className={`relative flex min-h-64 flex-col overflow-hidden rounded-2xl border border-[#2d2117]/10 bg-gradient-to-br ${badge.colors} p-5 text-[#332b20] shadow-sm transition-transform hover:-translate-y-0.5 sm:p-6`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className={`text-xs font-bold tracking-[0.14em] uppercase ${badge.accent}`}>{badge.count} notes</p>
                    <h3 className="mt-1 font-serif text-2xl">{badge.title}</h3>
                  </div>
                  <div className="relative grid size-28 shrink-0 place-items-center sm:size-32">
                    <Image
                      src={badge.image}
                      alt={`${badge.count}-note ${badge.title} badge`}
                      width={128}
                      height={128}
                      className={`h-full w-full object-contain drop-shadow-md ${unlocked ? "" : "grayscale opacity-45"}`}
                    />
                    {!unlocked ? (
                      <span className="absolute bottom-1 right-1 grid size-8 place-items-center rounded-full border border-white/80 bg-[#332b20] text-white shadow">
                        <LockKeyhole aria-hidden="true" className="size-4" />
                      </span>
                    ) : null}
                  </div>
                </div>
                <p className="mt-3 max-w-sm text-sm leading-6 text-[#514637]">{badge.description}</p>
                <p className={`mt-auto pt-4 text-sm font-semibold ${badge.accent}`} aria-live="polite">
                  {isLoadingNotes
                    ? "Checking your collection…"
                    : result.error
                      ? "Badge status unavailable"
                      : unlocked
                        ? "Badge unlocked"
                        : `${badge.count - noteCount} more notes to unlock`}
                </p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
