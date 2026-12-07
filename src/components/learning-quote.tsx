"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { Pause, Play } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { LEARNING_QUOTES } from "@/lib/learning-quotes";

const INTERVAL_MS = 20_000;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const media = window.matchMedia(REDUCED_MOTION_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function getReducedMotion() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

export function LearningQuote() {
  const { t } = useLanguage();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => false);
  const quoteRef = useRef<HTMLParagraphElement>(null);
  const indexRef = useRef(0);
  const quote = LEARNING_QUOTES[index];

  useEffect(() => {
    const node = quoteRef.current;
    if (!node || paused || reducedMotion) return;

    const advance = () => {
      const next = (indexRef.current + 1) % LEARNING_QUOTES.length;
      const apply = () => {
        indexRef.current = next;
        setIndex(next);
      };

      gsap.to(node, {
        opacity: 0,
        y: -10,
        duration: 0.55,
        ease: "power2.in",
        onComplete: () => {
          apply();
          gsap.fromTo(
            node,
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" },
          );
        },
      });
    };

    const id = window.setInterval(advance, INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [paused, reducedMotion]);

  return (
    <div className="flex max-w-2xl flex-col items-start gap-3 sm:flex-row sm:gap-4">
      <p ref={quoteRef} className="min-h-24 min-w-0 flex-1 text-base leading-7 text-muted">
        <span className="font-medium text-ink">{quote.author}: </span>“{quote.text}”
      </p>
      {!reducedMotion && (
        <button
          type="button"
          onClick={() => setPaused((value) => !value)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-sm text-sm font-medium text-muted transition hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine"
        >
          {paused ? <Play aria-hidden="true" className="size-3.5" /> : <Pause aria-hidden="true" className="size-3.5" />}
          {paused ? t.playQuotes : t.pauseQuotes}
        </button>
      )}
    </div>
  );
}
