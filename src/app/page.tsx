import type { Metadata } from "next";
import Image from "next/image";
import { HomeHeadline } from "@/components/home-headline";
import { LanguageSwitch } from "@/components/language-switch";
import { LearningQuote } from "@/components/learning-quote";
import { NoteLibrary } from "@/components/note-library";
import { FaqSection } from "@/components/faq-section";
import { Reveal } from "@/components/reveal";

export const metadata: Metadata = {
  title: "Learnora",
};

export default function HomePage() {
  return (
    <div>
      <div className="flex justify-end pt-5 md:pt-6">
        <LanguageSwitch />
      </div>
      <section className="border-b border-line pt-6 pb-9 sm:pt-8 sm:pb-11">
        <div className="inline-flex items-center gap-3 sm:gap-4">
          <Image
            src="/Learnora%20_%20Living%20lampnew.gif"
            alt=""
            aria-hidden="true"
            width={282}
            height={322}
            unoptimized
            className="brand-light h-16 w-16 shrink-0 object-contain sm:h-20 sm:w-20"
          />
          <Image
            src="/Learnora%20_%20Living%20lamp%20%C2%B7%20Dark%20modenew.gif"
            alt=""
            aria-hidden="true"
            width={600}
            height={600}
            unoptimized
            className="brand-dark h-16 w-16 shrink-0 object-contain sm:h-20 sm:w-20"
          />
          <span className="-ml-6 font-sans text-4xl font-medium tracking-tight text-ink sm:text-5xl">Learnora</span>
        </div>
        <HomeHeadline />
        <div className="mt-6">
          <LearningQuote />
        </div>
      </section>
      <Reveal className="mt-8">
        <NoteLibrary />
      </Reveal>
      <Reveal>
        <FaqSection />
      </Reveal>
    </div>
  );
}