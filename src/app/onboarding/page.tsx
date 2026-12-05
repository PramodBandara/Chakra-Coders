import type { Metadata } from "next";
import { Suspense } from "react";
import { OnboardingPage } from "@/components/onboarding-page";

export const metadata: Metadata = {
  title: "Study details",
};

export default function OnboardingRoutePage() {
  return (
    <div>
      <p className="text-sm font-medium tracking-[0.16em] text-pine uppercase">Before you start</p>
      <h1 className="mt-2 font-serif text-3xl tracking-tight sm:text-4xl">Study details</h1>
      <div className="mt-8">
        {/* useSearchParams inside OnboardingPage requires a Suspense boundary under cacheComponents */}
        <Suspense fallback={<p className="text-sm text-muted">Loading your questions…</p>}>
          <OnboardingPage />
        </Suspense>
      </div>
    </div>
  );
}
