"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { OnboardingForm, type OnboardingAnswers } from "@/components/onboarding-form";
import { SignInButton } from "@/components/sign-in-button";
import { SetupPanel } from "@/components/setup-panel";
import { useAuth } from "@/components/auth-provider";
import { useLanguage } from "@/components/language-provider";
import { submitOnboarding } from "@/lib/onboarding";

/**
 * Relative in-app target only. Blocks `//host`, `/\host` and `/./\/host` style
 * payloads (the last survives URL parsing as an absolute-looking pathname), so a
 * crafted ?next= can never leave the app.
 */
export function safeNextParam(value: string | null) {
  if (!value) return "/dashboard";
  if (!value.startsWith("/")) return "/dashboard";
  let parsed: URL | null = null;
  try {
    parsed = new URL(value, "http://local.internal");
  } catch {
    parsed = null;
  }
  if (!parsed || parsed.origin !== "http://local.internal") return "/dashboard";
  const path = parsed.pathname;
  if (path.startsWith("//") || path.includes("\\")) return "/dashboard";
  if (path === "/onboarding") return "/dashboard";
  return `${path}${parsed.search}${parsed.hash}`;
}

export function OnboardingPage() {
  const { configured, loading, user, profile, refreshAccess } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNextParam(params.get("next"));
  // Locked on first render: ?next= changing must not yank the user elsewhere.
  const target = useRef(next);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  // Hydration-safe: captured once so a profile arriving later cannot remount,
  // reset, or wipe answers already typed into the form.
  const [initialValues] = useState<Partial<OnboardingAnswers> | undefined>(
    () => profile?.onboarding ?? undefined,
  );

  const completed = profile?.onboardingCompleted === true;

  useEffect(() => {
    if (completed) router.replace(target.current);
  }, [completed, router]);

  if (!configured) return <SetupPanel />;
  if (loading) return <p className="text-sm text-muted">{t.checkingSession}</p>;
  if (!user) {
    return (
      <section className="rounded-lg border border-line bg-card p-6">
        <h2 className="font-serif text-2xl">{t.onboardingSigninHeading}</h2>
        <p className="mt-2 text-sm leading-6 text-muted">{t.onboardingSigninBody}</p>
        <div className="mt-5">
          <SignInButton />
        </div>
      </section>
    );
  }
  if (completed) return <p className="text-sm text-muted">{t.onboardingReturning}</p>;

  async function handleSubmit(answers: OnboardingAnswers) {
    setSubmitting(true);
    setErrorMessage(null);
    try {
      await submitOnboarding(answers, "create");
      await refreshAccess();
      router.replace(target.current);
    } catch (error) {
      // Set state, never rethrow: OnboardingForm swallows thrown messages.
      setErrorMessage(error instanceof Error ? error.message : t.onboardingLoadFailed);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <OnboardingForm
      mode="create"
      initialValues={initialValues}
      onSubmit={handleSubmit}
      submitting={submitting}
      errorMessage={errorMessage ?? undefined}
    />
  );
}
