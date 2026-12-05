import type { Metadata } from "next";
import Image from "next/image";
import { HomeHeadline } from "@/components/home-headline";
import { LanguageSwitch } from "@/components/language-switch";
import { LearningQuote } from "@/components/learning-quote";
import { LearnoraMark } from "@/components/learnora-mark";
import { NoteLibrary } from "@/components/note-library";
import { FaqSection } from "@/components/faq-section";

export const metadata: Metadata = {
  title: "Learnora",
};

export default function HomePage() {
  return (
    <div>
      <LanguageSwitch />
      <section className="border-b border-line pt-14 pb-8 md:pt-0 sm:pb-10">
        <LearnoraMark variant="lockup" animate className="h-16 sm:h-20" />
        <HomeHeadline />
        <div className="mt-7 grid items-end gap-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-10">
          <LearningQuote />
          <Image
            src="/children_with_papers.svg"
            alt=""
            width={336}
            height={159}
            unoptimized
            className="children-papers-light h-auto w-56 justify-self-end sm:w-64 lg:w-72"
          />
          <Image
            src="/children_with_papers_dark.png"
            alt=""
            width={336}
            height={159}
            unoptimized
            className="children-papers-dark h-auto w-56 justify-self-end sm:w-64 lg:w-72"
          />
        </div>
      </section>
      <div className="mt-8">
        <NoteLibrary />
      </div>
      <FaqSection />
    </div>
  );
}
