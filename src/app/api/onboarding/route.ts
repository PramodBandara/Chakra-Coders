import { saveOnboarding } from "@/lib/directory";
import { accountFromRequest, jsonError } from "@/lib/note-access";
import { normalizeOnboarding, type OnboardingInput } from "@/lib/onboarding-validation";

/**
 * Coerces an untrusted JSON body into OnboardingInput without throwing:
 * normalizeOnboarding() assumes strings/string[], so objects, numbers-in-arrays
 * and other exotic values are dropped here (never trusted for the store).
 */
function toInput(body: Record<string, unknown>): OnboardingInput {
  const stringish = (value: unknown) =>
    typeof value === "string" || typeof value === "number" ? value : undefined;
  const str = (value: unknown) => (typeof value === "string" ? value : undefined);

  return {
    age: stringish(body.age),
    userType: str(body.userType),
    grade: str(body.grade),
    stream: str(body.stream),
    medium: str(body.medium),
    subjects: Array.isArray(body.subjects)
      ? body.subjects.filter((item): item is string => typeof item === "string").slice(0, 40)
      : undefined,
    universityYear: str(body.universityYear),
    fieldOfStudy: str(body.fieldOfStudy),
    fieldOther: str(body.fieldOther),
    institution: str(body.institution),
    adultPurpose: str(body.adultPurpose),
  };
}

async function handle(request: Request, mode: "create" | "edit") {
  try {
    const viewer = await accountFromRequest(request, true);
    if (!viewer) return Response.json({ error: "Sign in again to continue." }, { status: 401 });

    const parsed = (await request.json().catch(() => null)) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return Response.json({ error: "Invalid onboarding answers." }, { status: 400 });
    }
    const answers = normalizeOnboarding(toInput(parsed as Record<string, unknown>));
    if (!answers) return Response.json({ error: "Invalid onboarding answers." }, { status: 400 });

    const person = await saveOnboarding(viewer.account, answers, mode);
    return Response.json({ person });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  return handle(request, "create");
}

export async function PATCH(request: Request) {
  return handle(request, "edit");
}
