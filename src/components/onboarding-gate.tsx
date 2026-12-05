"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";

export const ONBOARDING_PATH = "/onboarding";

/**
 * Client-side gate: an authenticated account with no completed onboarding is
 * sent to /onboarding?next=<current path>. Children always render, so the app
 * shell never blanks while the redirect is decided or in flight.
 */
export function OnboardingGate({ children }: { children: React.ReactNode }) {
  const { loading, user, profile } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    // Wait for the session: never redirect signed-out visitors, and never guess
    // while profile/onboardingCompleted is still unknown (that is what loops).
    if (loading || !user || !profile) return;
    if (profile.onboardingCompleted) return;
    if (pathname === ONBOARDING_PATH) return;
    router.replace(`${ONBOARDING_PATH}?next=${encodeURIComponent(pathname || "/dashboard")}`);
  }, [loading, user, profile, pathname, router]);

  return <>{children}</>;
}
