import type { Metadata } from "next";
import Image from "next/image";
import { AnimatedBook } from "@/components/animated-book";
import { NoteLibrary } from "@/components/note-library";

export const metadata: Metadata = {
  title: "Library",
};

export default function HomePage() {
  return (
    <div>
      <section className="border-b border-line pb-8 sm:pb-10">
        <p className="text-sm font-medium tracking-[0.16em] text-pine uppercase"></p>
        <h1
          aria-label="Notes worth keeping"
          className="mt-5 flex flex-wrap items-center gap-x-1 gap-y-1 text-[clamp(3rem,5.2vw,5rem)] leading-[0.88] tracking-[-0.065em] text-ink sm:gap-x-2"
        >
          <span className="font-serif font-semibold">Notes </span>
          <AnimatedBook
            src="/yello_book.svg"
            width={52}
            height={70}
            className="h-[0.56em] w-auto shrink-0"
            rotation={1.5}
            duration={2}
          />
          <span className="font-sans font-bold">worth </span>
          <AnimatedBook
            src="/redbook_hand.svg"
            width={118}
            height={127}
            className="h-[0.9em] w-auto shrink-0"
            rotation={-1}
            duration={2.6}
          />
          <span className="font-sans font-bold">keeping</span>
        </h1>
        <div className="mt-7 grid items-end gap-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-10">
          <p className="max-w-2xl text-base leading-7 text-muted">
            Guests can read approved notes. Students sign in with Google to upload. An admin or moderator checks each
            file before it joins the library.
          </p>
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
    </div>
  );
}
