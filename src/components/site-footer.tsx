"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { LearnoraMark } from "@/components/learnora-mark";
import { ADMIN_EMAIL } from "@/lib/access";

const team = [
  { name: "Pramod", href: "https://www.linkedin.com/in/manthreekoralegedarapramodbandara" },
  { name: "Supun", href: "https://www.linkedin.com/in/supunronline" },
  { name: "Dulara", href: "https://www.linkedin.com/in/dulara-vithanage-5b6522344" },
  { name: "Senuk", href: "https://www.linkedin.com/in/senuk-bindusara" },
];

export function SiteFooter() {
  const pathname = usePathname();

  if (pathname !== "/") return null;

  return (
    <footer className="w-full px-4 pb-10 sm:px-6 md:pb-8 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-2 items-start gap-x-4 gap-y-6 pt-8 sm:grid-cols-3">
          <section aria-labelledby="footer-team-title" className="order-2 sm:order-1">
            <h2 id="footer-team-title" className="mb-1 text-base font-medium">
              Meet Our Team
            </h2>
            <ul className="space-y-1 text-sm text-ink/80">
              {team.map(({ name, href }) => (
                <li key={name}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-0.5 hover:text-ink"
                  >
                    {name}
                    <span className="sr-only">(opens in a new tab)</span>
                    <ArrowUpRight aria-hidden="true" className="size-3" />
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <div className="col-span-2 order-1 flex flex-col items-center text-center sm:col-span-1 sm:order-2">
            <LearnoraMark variant="mark" className="h-10" />
            <p className="mt-1 text-xl font-semibold tracking-tight">Learnora</p>
            <p className="font-serif text-base text-ink/80">“Notes worth keeping.”</p>
          </div>

          <nav aria-label="Footer" className="order-3 justify-self-end pt-6 sm:pt-8">
            <ul className="space-y-1 text-sm text-ink/80">
              <li>
                <Link href="/" className="hover:text-ink">Home</Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-ink">Dashboard</Link>
              </li>
              <li>
                <a href={`mailto:${ADMIN_EMAIL}`} className="hover:text-ink">Email us</a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-8 rounded-full border-t-[3px] border-ink" />
        <p className="pt-2 text-center text-xs text-ink/80">
          © {new Date().getFullYear()} Learnora. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
