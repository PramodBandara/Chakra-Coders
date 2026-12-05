"use client";

import { ChevronDown } from "lucide-react";
import { useLanguage } from "@/components/language-provider";

export function FaqSection() {
  const { t } = useLanguage();

  return (
    <section aria-labelledby="faq-title" className="mt-14 border-t border-line pt-8 sm:mt-16 sm:pt-10">
      <h2 id="faq-title" className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
        {t.faqTitle}
      </h2>

      <div className="mt-6 divide-y divide-line border-y border-line">
        {t.faq.map((faq, index) => (
          <details key={faq.question} className="group" open={index === 0}>
            <summary className="flex cursor-pointer list-none items-center gap-3 py-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine focus-visible:ring-offset-4">
              <span className="font-mono text-xs text-muted">{String(index + 1).padStart(2, "0")}</span>
              <span className="flex-1 text-base font-semibold sm:text-lg">{faq.question}</span>
              <ChevronDown
                aria-hidden="true"
                className="size-5 shrink-0 text-muted transition-transform duration-200 group-open:rotate-180"
              />
            </summary>
            <div className="pb-5 pl-10 pr-8 text-sm leading-6 text-muted sm:text-base sm:leading-7">
              <p>{faq.answer}</p>
              {faq.note ? (
                <p className="mt-3 rounded-md border border-line bg-active px-3 py-2 font-medium text-ink">{faq.note}</p>
              ) : null}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
