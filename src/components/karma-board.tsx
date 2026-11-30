"use client";

import { useEffect, useState } from "react";

type Leader = { name: string; karma: number };

export function KarmaBoard() {
  const [leaders, setLeaders] = useState<Leader[]>([]);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/leaderboard", { cache: "no-store" })
      .then((response) => response.json())
      .then((body: { leaders?: Leader[] }) => {
        if (!cancelled) setLeaders(body.leaders ?? []);
      })
      .catch(() => {
        if (!cancelled) setLeaders([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="rounded-lg border border-line bg-[#f7f7f5] p-4">
      <h2 className="text-sm font-semibold">Karma</h2>
      <p className="mt-1 text-xs leading-5 text-muted">Accepted notes are worth 10. Each rating point adds to the author.</p>
      {leaders.length === 0 ? (
        <p className="mt-3 text-sm text-muted">No karma yet.</p>
      ) : (
        <ol className="mt-3 space-y-2">
          {leaders.map((person, index) => (
            <li key={`${person.name}-${index}`} className="flex items-center justify-between gap-3 text-sm">
              <span>
                <span className="mr-2 text-muted">{index + 1}</span>
                {person.name}
              </span>
              <span className="font-semibold tabular-nums">{person.karma}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
