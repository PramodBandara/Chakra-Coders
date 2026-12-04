import { ChevronDown } from "lucide-react";

const faqs = [
  {
    question: "What can I use this app for?",
    answer:
      "It is a shared library for finding Advanced Level notes, searching by subject or tags, rating resources, and practicing with quizzes.",
  },
  {
    question: "Why are my uploaded notes not visible in the library?",
    answer: (
      <>
        <p>
          All uploads go through moderator review first. They appear publicly
          only after they are approved.
        </p>
        <p className="mt-3 rounded-md border border-line bg-active px-3 py-2 font-medium text-ink">
          If you don&apos;t add a clear description of notes, it won&apos;t be accepted by the admin. And don&apos;t upload blurry images.
        </p>
      </>
    ),
  },
  {
    question: "What files can I upload and are there limits?",
    answer:
      "You can upload PDF, JPEG, or PNG files up to 10 MB, with a limit of five new uploads per day. Sign in with Google to upload.",
  },
];

export function FaqSection() {
  return (
    <section aria-labelledby="faq-title" className="mt-14 border-t border-line pt-8 sm:mt-16 sm:pt-10">
      <h2 id="faq-title" className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
        Frequently Asked Questions
      </h2>

      <div className="mt-6 divide-y divide-line border-y border-line">
        {faqs.map((faq, index) => (
          <details key={faq.question} className="group" open={index === 0}>
            <summary className="flex cursor-pointer list-none items-center gap-3 py-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine focus-visible:ring-offset-4">
              <span className="font-mono text-xs text-muted">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="flex-1 text-base font-semibold sm:text-lg">
                {faq.question}
              </span>
              <ChevronDown
                aria-hidden="true"
                className="size-5 shrink-0 text-muted transition-transform duration-200 group-open:rotate-180"
              />
            </summary>
            <div className="pb-5 pl-10 pr-8 text-sm leading-6 text-muted sm:text-base sm:leading-7">
              {faq.answer}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
