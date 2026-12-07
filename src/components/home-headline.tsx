"use client";

import { AnimatedBook } from "@/components/animated-book";
import { useLanguage } from "@/components/language-provider";

export function HomeHeadline() {
  const { locale, t } = useLanguage();

  if (locale !== "en") {
    return (
      <h1 className="mt-5 max-w-3xl font-serif text-[clamp(2.4rem,5vw,4.25rem)] font-semibold leading-[1.2] text-ink">
        {t.headline}
      </h1>
    );
  }

  return (
    <h1
      aria-label={t.headlineAria}
      className="mt-5 flex flex-wrap items-center gap-x-1 gap-y-1 font-serif text-[clamp(3rem,5.2vw,5rem)] font-semibold leading-[0.95] tracking-[-0.03em] text-ink sm:gap-x-2"
    >
      <span>Notes </span>
      <AnimatedBook
        src="/yello_book.svg"
        width={52}
        height={70}
        className="h-[0.56em] w-auto shrink-0"
        rotation={1.5}
        duration={2}
      />
      <span>worth </span>
      <AnimatedBook
        src="/redbook_hand.svg"
        darkSrc="/redbook_hand_darkmod.svg"
        width={118}
        height={127}
        className="h-[0.9em] w-auto shrink-0"
        rotation={-1}
        duration={2.6}
      />
      <span>keeping</span>
    </h1>
  );
}
