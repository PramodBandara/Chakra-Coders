import type { OnboardingAnswers } from "@/lib/onboarding-validation";

export const ADMIN_EMAIL = "pramodxxpc@gmail.com";

export type AccountRole = "student" | "moderator" | "admin";

export type DirectoryPerson = {
  id: string;
  email: string;
  name: string;
  role: AccountRole;
  karma: number;
  signedIn: boolean;
  /** Only present on the /api/session payload for the signed-in account. */
  onboarding?: OnboardingAnswers | null;
  /** True when validated answers and a completion timestamp are both stored. */
  onboardingCompleted?: boolean;
};

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function isAdministratorEmail(email: string | null | undefined) {
  return normalizeEmail(email ?? "") === ADMIN_EMAIL;
}
