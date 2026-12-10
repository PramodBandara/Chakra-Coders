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
            className="brand-light h-12 w-auto shrink-0 object-contain sm:h-14"
          />
          <Image
            src="/Learnora%20_%20Living%20lamp%20%C2%B7%20Dark%20modenew.gif"
            alt=""
            aria-hidden="true"
            width={600}
            height={600}
            unoptimized
            className="brand-dark h-14 w-auto shrink-0 object-contain sm:h-16"
          />
          <Image
            src="/learnora_text.svg"
            alt="Learnora"
            width={242}
            height={46}
            unoptimized
            className="brand-light h-8 w-auto shrink-0 sm:h-10"
          />
          <Image
            src="/learnora_text_darkmod.svg"
            alt=""
            width={242}
            height={46}
            unoptimized
            className="brand-dark h-8 w-auto shrink-0 sm:h-10"
          />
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