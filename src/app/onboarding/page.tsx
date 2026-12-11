import type { Metadata } from "next";
import { Suspense } from "react";
import { OnboardingPage } from "@/components/onboarding-page";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = {
  title: "Study details",
};

export default function OnboardingRoutePage() {
  return (
    <div>
      <PageHeader eyebrow="Before you start" title="Study details" />
      <div className="mt-8">
        {/* useSearchParams inside OnboardingPage requires a Suspense boundary under cacheComponents */}
        <Suspense fallback={<p className="text-sm text-muted">Loading your questions…</p>}>
          <OnboardingPage />
        </Suspense>
      </div>
    </div>
  );
}
