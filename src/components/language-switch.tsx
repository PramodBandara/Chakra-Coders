"use client";

import { useLanguage } from "@/components/language-provider";
import { LOCALES, type Locale } from "@/lib/messages";

const LABELS: Record<Locale, string> = {
  en: "English",
  si: "සිංහල",
  ta: "தமிழ்",
};

const SCRIPT: Record<Locale, string> = {
  en: "font-sans",
  si: "[font-family:var(--font-sinhala),sans-serif]",
  ta: "[font-family:var(--font-tamil),sans-serif]",
};

export function LanguageSwitch({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t.language}
      className={`inline-flex items-center rounded-full bg-sidebar p-1 ring-1 ring-line/80 ${
        compact ? "" : "fixed top-[4.5rem] right-4 z-30 shadow-sm md:top-5 md:right-6"
      }`}
    >
      {LOCALES.map((item) => {
        const active = item === locale;
        return (
          <button
            key={item}
            type="button"
            aria-pressed={active}
            className={`rounded-full leading-none outline-none transition duration-200 ease-out focus-visible:ring-2 focus-visible:ring-pine/30 ${SCRIPT[item]} ${
              compact ? "px-2.5 py-1.5 text-[13px]" : "px-3.5 py-1.5 text-sm"
            } ${active ? "bg-action font-medium text-action-foreground shadow-[0_1px_2px_rgba(0,0,0,0.12)]" : "text-muted hover:text-ink"}`}
            onClick={() => setLocale(item)}
          >
            {LABELS[item]}
          </button>
        );
      })}
    </div>
  );
}
