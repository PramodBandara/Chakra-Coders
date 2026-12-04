"use client";

import { useRef, useState } from "react";
import { formatFirebaseError } from "@/lib/errors";
import { streamQuiz } from "@/lib/notes";
import type { QuizQuestion } from "@/lib/types";

export function PracticeQuiz({ noteId, signedIn }: { noteId: string; signedIn: boolean }) {
  const [questions, setQuestions] = useState<QuizQuestion[] | null>(null);
  const [picks, setPicks] = useState<Array<number | null>>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  async function load() {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setError(null);
    setQuestions([]);
    setPicks([]);
    try {
      await streamQuiz(
        noteId,
        (question) => {
          setQuestions((current) => [...(current ?? []), question]);
          setPicks((current) => [...current, null]);
        },
        controller.signal,
      );
    } catch (loadError: unknown) {
      if (controller.signal.aborted) return;
      setError(formatFirebaseError(loadError));
      setQuestions((current) => (current && current.length > 0 ? current : null));
    } finally {
      if (abortRef.current === controller) setLoading(false);
    }
  }

  const answered = questions ? picks.filter((pick) => pick !== null).length : 0;
  const correct = questions ? picks.filter((pick, index) => pick === questions[index]?.answer).length : 0;
  const started = questions !== null;

  return (
    <section className="mt-8 border-t border-line pt-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl">Practice quiz</h2>
          <p className="mt-1 text-sm text-muted">Questions appear one at a time while they are written. Check the file if an answer looks off.</p>
        </div>
        {signedIn && started ? (
          <button type="button" className="btn btn-quiet" disabled={loading} onClick={() => void load()}>
            {loading ? "Writing…" : "New quiz"}
          </button>
        ) : null}
      </div>

      {!signedIn ? <p className="mt-3 text-sm text-muted">Sign in to practice from this note.</p> : null}

      {signedIn && !started ? (
        <button type="button" className="btn btn-primary mt-4" disabled={loading} onClick={() => void load()}>
          Start quiz
        </button>
      ) : null}

      {error ? <p className="mt-3 text-sm text-clay">{error}</p> : null}

      {started ? (
        <ol className="mt-4 grid gap-4">
          {questions.map((question, index) => (
            <li key={`${index}-${question.prompt}`} className="quiz-question-in rounded-lg border border-line px-4 py-3">
              <p className="text-sm font-medium">
                {index + 1}. {question.prompt}
              </p>
              <div className="mt-2 grid gap-2">
                {question.choices.map((choice, choiceIndex) => {
                  const picked = picks[index] === choiceIndex;
                  const revealed = picks[index] !== null;
                  const isAnswer = question.answer === choiceIndex;
                  const tone = !revealed
                    ? "border-line hover:bg-[#f7f7f5]"
                    : isAnswer
                      ? "border-pine bg-pine/10"
                      : picked
                        ? "border-clay bg-clay/10"
                        : "border-line";
                  return (
                    <button
                      key={`${index}-${choiceIndex}`}
                      type="button"
                      className={`rounded-md border px-3 py-2 text-left text-sm ${tone}`}
                      onClick={() => {
                        setPicks((current) => current.map((pick, pickIndex) => (pickIndex === index ? choiceIndex : pick)));
                      }}
                    >
                      {choice}
                    </button>
                  );
                })}
              </div>
            </li>
          ))}
          {loading ? (
            <li className="rounded-lg border border-dashed border-line px-4 py-3 text-sm text-muted">
              Writing question {questions.length + 1}…
            </li>
          ) : null}
          {!loading && questions.length > 0 && answered === questions.length ? (
            <p className="text-sm text-muted">
              {correct} of {questions.length} correct.
            </p>
          ) : null}
        </ol>
      ) : null}
    </section>
  );
}
