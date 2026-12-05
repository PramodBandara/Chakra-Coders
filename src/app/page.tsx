import type { Metadata } from "next";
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
        <div className="mt-7">
          <LearningQuote />
        </div>
      </section>
      <div className="mt-8">
        <NoteLibrary />
      </div>
      <FaqSection />
    </div>
  );
}
