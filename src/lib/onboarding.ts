import { getFirebase } from "@/lib/firebase";
import type { OnboardingAnswers } from "@/lib/onboarding-validation";
import type { DirectoryPerson } from "@/lib/access";

/** Same bearer-token pattern as authHeader() in src/lib/notes.ts. */
async function authHeader(): Promise<Record<string, string>> {
  const user = getFirebase()?.auth.currentUser;
  if (!user) throw new Error("Sign in again to continue.");
  return { Authorization: `Bearer ${await user.getIdToken()}`, "Content-Type": "application/json" };
}

/**
 * Persist onboarding answers for the signed-in account.
 * Throws with the server's message so the caller can show it in the form.
 */
export async function submitOnboarding(
  answers: OnboardingAnswers,
  mode: "create" | "edit",
): Promise<DirectoryPerson> {
  const response = await fetch("/api/onboarding", {
    method: mode === "edit" ? "PATCH" : "POST",
    headers: await authHeader(),
    body: JSON.stringify(answers),
    cache: "no-store",
  });
  const body = (await response.json().catch(() => ({}))) as {
    person?: DirectoryPerson;
    error?: string;
  };
  if (!response.ok || !body.person) {
    throw new Error(body.error || "Could not save your answers.");
  }
  return body.person;
}
