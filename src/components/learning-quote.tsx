"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { LEARNING_QUOTES } from "@/lib/learning-quotes";

const INTERVAL_MS = 20_000;

export function LearningQuote() {
  const [index, setIndex] = useState(0);
  const quoteRef = useRef<HTMLParagraphElement>(null);
  const indexRef = useRef(0);
  const quote = LEARNING_QUOTES[index];

  useEffect(() => {
    const node = quoteRef.current;
    if (!node) return;

    const advance = (animate: boolean) => {
      const next = (indexRef.current + 1) % LEARNING_QUOTES.length;
      const apply = () => {
        indexRef.current = next;
        setIndex(next);
      };

      if (!animate) {
        apply();
        return;
      }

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

    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const id = window.setInterval(() => advance(true), INTERVAL_MS);
      return () => window.clearInterval(id);
    });
    media.add("(prefers-reduced-motion: reduce)", () => {
      const id = window.setInterval(() => advance(false), INTERVAL_MS);
      return () => window.clearInterval(id);
    });

    return () => media.revert();
  }, []);

  return (
    <p
      ref={quoteRef}
      aria-live="polite"
      aria-atomic="true"
      className="min-h-24 max-w-2xl text-base leading-7 text-muted"
    >
      <span className="font-medium text-ink">{quote.author}: </span>“{quote.text}”
    </p>
  );
}
