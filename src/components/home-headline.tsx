"use client";

import type { ReactNode } from "react";
import { AnimatedBook } from "@/components/animated-book";
import { useLanguage } from "@/components/language-provider";

export function HomeHeadline() {
  const { locale, t } = useLanguage();
  const isEnglish = locale === "en";
  const words = t.headline.split(/\s+/).filter(Boolean);

  const parts: ReactNode[] = [];
  words.forEach((word, index) => {
    parts.push(
      <span
        key={`word-${index}`}
        className={
          isEnglish && index > 0 ? "font-sans font-bold" : "font-serif font-semibold"
        }
      >
        {word}
      </span>,
    );
    if (words.length > 1 && index === 0) {
      parts.push(
        <AnimatedBook
          key="book-yellow"
          src="/yello_book.svg"
          width={52}
          height={70}
          className="h-[0.56em] w-auto shrink-0"
          rotation={1.5}
          duration={2}
        />,
      );
    }
    if (words.length > 2 && index === words.length - 2) {
      parts.push(
        <AnimatedBook
          key="book-red"
          src="/redbook_hand.svg"
          darkSrc="/redbook_hand_darkmod.svg"
          width={118}
          height={127}
          className="h-[0.9em] w-auto shrink-0"
          rotation={-1}
          duration={2.6}
        />,
      );
    }
  });

  return (
    <h1
      aria-label={t.headlineAria}
      className={
        isEnglish
          ? "mt-5 flex flex-wrap items-center gap-x-2 gap-y-2 text-[clamp(3rem,5.2vw,5rem)] leading-[0.88] tracking-[-0.065em] text-ink sm:gap-x-3"
          : "mt-5 flex max-w-3xl flex-wrap items-center gap-x-2 gap-y-2 font-serif text-[clamp(2.4rem,5vw,4.25rem)] font-semibold leading-[1.2] text-ink sm:gap-x-3"
      }
    >
      {parts}
    </h1>
  );
}
