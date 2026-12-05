import { ADMIN_EMAIL, isAdministratorEmail, normalizeEmail, type AccountRole, type DirectoryPerson } from "@/lib/access";
import { normalizeOnboarding, type OnboardingAnswers } from "@/lib/onboarding-validation";
import type { VerifiedAccount } from "@/lib/firebase-token";

type ProfileRow = {
  id: string;
  email: string;
  name: string;
  role: AccountRole;
  karma?: number;
  onboarding?: OnboardingAnswers | null;
  onboarding_completed_at?: string | null;
};

const ONBOARDING_FILE = "profile-onboarding.json";
const CHECKED_COLUMNS = "id,email,name,role,karma,onboarding,onboarding_completed_at";

export type OnboardingRecord = {
  onboarding: OnboardingAnswers | null;
  onboardingCompleted: boolean;
  completedAt: string | null;
};

let onboardingChain: Promise<unknown> = Promise.resolve();

/**
 * Onboarding is stored in its own JSON document (`account-access/profile-onboarding.json`),
 * keyed by verified email, exactly like notes.json / ratings.json in
 * `src/lib/note-store.ts`. It needs no SQL migration and works in both
 * `ensureStore()` modes: the storage fallback and the `profiles` table road,
 * where the two columns are only written when they already exist.
 */
async function readOnboardingMap(): Promise<Record<string, OnboardingRecord>> {
  await ensureBucket();
  const response = await storageFetch(`object/${BUCKET}/${ONBOARDING_FILE}`);
  if (response.status === 400 || response.status === 404) return {};
  if (!response.ok) throw new Error("Could not read onboarding records from Supabase.");
  const data = (await response.json()) as Record<string, OnboardingRecord>;
  return data && typeof data === "object" && !Array.isArray(data) ? data : {};
}

async function writeOnboardingMap(map: Record<string, OnboardingRecord>) {
  await ensureBucket();
  const response = await storageFetch(`object/${BUCKET}/${ONBOARDING_FILE}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-upsert": "true" },
    body: JSON.stringify(map),
  });
  if (!response.ok) throw new Error("Could not save onboarding records in Supabase.");
}

/**
 * Only whitelisted, still-valid answers reach the client, and an unvalidated row
 * counts as not completed. A row written before option lists changed therefore
 * re-asks rather than leaking (or gating on) stale data.
 */
function toRecord(stored: unknown, completedAt: unknown): OnboardingRecord {
  const raw = stored as OnboardingAnswers | null | undefined;
  const stamp = typeof completedAt === "string" && completedAt ? completedAt : null;
  if (!raw || !stamp) return { onboarding: null, onboardingCompleted: false, completedAt: null };
  const onboarding = normalizeOnboarding(raw);
  if (!onboarding) return { onboarding: null, onboardingCompleted: false, completedAt: null };
  return { onboarding, onboardingCompleted: true, completedAt: stamp };
}

async function readOnboardingRecord(email: string, row?: ProfileRow | null): Promise<OnboardingRecord> {
  if (row?.onboarding && row.onboarding_completed_at) {
    return toRecord(row.onboarding, row.onboarding_completed_at);
  }
  const map = await readOnboardingMap();
  const entry = map[normalizeEmail(email)];
  return toRecord(entry?.onboarding, entry?.completedAt);
}

/** Serialized read-modify-write so concurrent saves cannot lose records. */
async function writeOnboardingRecord(email: string, record: OnboardingRecord): Promise<void> {
  const task = async () => {
    const map = await readOnboardingMap();
    map[normalizeEmail(email)] = record;
    await writeOnboardingMap(map);
  };
  const run = onboardingChain.then(task, task);
  onboardingChain = run.then(
    () => undefined,
    () => undefined,
  );
  await run;
}

let ready: Promise<"table" | "storage"> | null = null;

function supabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Add the Supabase URL and server key to .env.local, then restart the dev server.");
  }
  return { url, key };
}

async function rest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { url, key } = supabaseConfig();
  const response = await fetch(`${url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });
  const text = await response.text();
  const body = text ? (JSON.parse(text) as { message?: string; code?: string }) : null;
  if (!response.ok) {
    const message = typeof body?.message === "string" ? body.message : "Supabase request failed.";
    const error = new Error(message) as Error & { code?: string; status?: number };
    error.code = typeof body?.code === "string" ? body.code : undefined;
    error.status = response.status;
    throw error;
  }
  return body as T;
}

function missingTable(error: unknown) {
  const coded = error as { code?: string; status?: number; message?: string };
  return coded.code === "PGRST205" || coded.status === 404 || /schema cache|does not exist/i.test(coded.message ?? "");
}

const BUCKET = "account-access";
const FILE = "profiles.json";

async function storageFetch(path: string, init: RequestInit = {}) {
  const { url, key } = supabaseConfig();
  return fetch(`${url}/storage/v1/${path}`, {
    ...init,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });
}

async function ensureBucket() {
  const existing = await storageFetch(`bucket/${BUCKET}`);
  if (existing.ok) return;
  const response = await storageFetch("bucket", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: BUCKET, public: false }),
  });
  if (response.ok || response.status === 409) return;
  const created = await storageFetch(`bucket/${BUCKET}`);
  if (created.ok) return;
  throw new Error("Could not prepare the Supabase account store.");
}

async function readStoredRows() {
  const response = await storageFetch(`object/${BUCKET}/${FILE}`);
  if (response.status === 400 || response.status === 404) return [];
  if (!response.ok) throw new Error("Could not read accounts from Supabase.");
  const rows = (await response.json()) as ProfileRow[];
  return Array.isArray(rows) ? rows : [];
}

let existsPromise: Promise<boolean> | null = null;

/** True only when the profiles table already has the two onboarding columns. */
function tableHasOnboardingColumns() {
  existsPromise ??= rest<ProfileRow[]>("profiles?select=onboarding,onboarding_completed_at&limit=1")
    .then(() => true)
    .catch((error: unknown) => {
      const coded = error as { code?: string; status?: number; message?: string };
      const missing =
        coded.code === "42703" || coded.code === "PGRST204" ||
        (coded.status === 400 && /could not find the|column|does not exist|not exist/i.test(coded.message ?? ""));
      if (!missing) {
        existsPromise = null; // auth/network failure: don't cache a wrong answer
      }
      return false;
    });
  return existsPromise;
}

async function writeStoredRows(rows: ProfileRow[]) {
  const response = await storageFetch(`object/${BUCKET}/${FILE}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-upsert": "true" },
    body: JSON.stringify(rows),
  });
  if (!response.ok) throw new Error("Could not save accounts in Supabase.");
}

async function ensureStore() {
  ready ??= (async () => {
    try {
      await rest<ProfileRow[]>("profiles?select=id&limit=1");
      return "table" as const;
    } catch (error) {
      const status = (error as { status?: number }).status;
      if (status === 401 || status === 403) {
        throw new Error("Supabase rejected the server key. Restart the dev server after saving .env.local.");
      }
      if (!missingTable(error)) throw error;
      await ensureBucket();
      await readStoredRows();
      return "storage" as const;
    }
  })().catch((error) => {
    ready = null;
    throw error;
  });
  return ready;
}

async function findByEmail(email: string) {
  const mode = await ensureStore();
  if (mode === "table") {
    const columns = (await tableHasOnboardingColumns()) ? CHECKED_COLUMNS : "id,email,name,role";
    const rows = await rest<ProfileRow[]>(
      `profiles?email=eq.${encodeURIComponent(email)}&select=${columns}&limit=1`,
    );
    return rows[0] ?? null;
  }
  const rows = await readStoredRows();
  return rows.find((row) => row.email === email) ?? null;
}

async function saveRow(row: ProfileRow) {
  const mode = await ensureStore();
  if (mode === "table") {
    const existing = await findByEmail(row.email);
    const columns = await tableHasOnboardingColumns();
    const body: ProfileRow = columns
      ? { ...existing, ...row, id: row.id, name: row.name, role: row.role, karma: row.karma ?? 0 }
      : {
          id: row.id,
          email: row.email,
          name: row.name,
          role: row.role,
          karma: row.karma ?? existing?.karma ?? 0,
        };
    const saved = existing
      ? (
          await rest<ProfileRow[]>(`profiles?email=eq.${encodeURIComponent(row.email)}`, {
            method: "PATCH",
            headers: { Prefer: "return=representation" },
            body: JSON.stringify(body),
          })
        )[0]
      : (
          await rest<ProfileRow[]>("profiles", {
            method: "POST",
            headers: { Prefer: "return=representation" },
            body: JSON.stringify(body),
          })
        )[0];
    return saved ?? row;
  }
  const rows = await readStoredRows();
  const previous = rows.find((item) => item.email === row.email);
  const next = rows.filter((item) => item.email !== row.email);
  // Storage-mode merge: name/role/karma updates must not clear stored onboarding.
  const base: ProfileRow = previous
    ? { ...previous, ...row, onboarding: row.onboarding ?? previous.onboarding ?? null, onboarding_completed_at: row.onboarding_completed_at ?? previous.onboarding_completed_at ?? null }
    : row;
  next.push(base);
  next.sort((a, b) => a.email.localeCompare(b.email));
  await writeStoredRows(next);
  return base;
}

function personFromRow(row: ProfileRow): DirectoryPerson {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    karma: typeof row.karma === "number" ? row.karma : 0,
    signedIn: !row.id.startsWith("email:"),
  };
}

function personWithOnboarding(row: ProfileRow, record: OnboardingRecord): DirectoryPerson {
  return {
    ...personFromRow(row),
    onboarding: record.onboarding,
    onboardingCompleted: record.onboardingCompleted,
  };
}

export async function syncAccount(account: VerifiedAccount): Promise<DirectoryPerson> {
  const existing = await findByEmail(account.email);
  const role: AccountRole = isAdministratorEmail(account.email) ? "admin" : (existing?.role ?? "student");
  const saved = await saveRow({
    id: account.uid,
    email: account.email,
    name: account.name,
    role,
    karma: existing?.karma ?? 0,
    // Explicit passthrough: syncAccount must never clear stored onboarding, in
    // either the profiles table path or the account-access/profiles.json path.
    onboarding: existing?.onboarding ?? null,
    onboarding_completed_at: existing?.onboarding_completed_at ?? null,
  });
  const record = await readOnboardingRecord(account.email, saved);
  return personWithOnboarding(saved, record);
}

export async function listPeople(): Promise<DirectoryPerson[]> {
  const mode = await ensureStore();
  const rows =
    mode === "table"
      ? await rest<ProfileRow[]>("profiles?select=id,email,name,role,karma&order=email.asc")
      : await readStoredRows();
  return rows.map(personFromRow).sort((a, b) => a.email.localeCompare(b.email));
}

export async function setModeratorAccess(email: string, role: "student" | "moderator"): Promise<DirectoryPerson> {
  const normalized = normalizeEmail(email);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    throw new Error("Enter the person's Google email address.");
  }
  if (normalized === ADMIN_EMAIL) {
    throw new Error("The administrator account keeps administrator access.");
  }
  const existing = await findByEmail(normalized);
  if (existing?.role === "admin") {
    throw new Error("The administrator account keeps administrator access.");
  }
  const saved = await saveRow({
    id: existing?.id ?? `email:${normalized}`,
    email: normalized,
    name: existing?.name || normalized.split("@")[0] || "Student",
    role,
    karma: existing?.karma ?? 0,
    onboarding: existing?.onboarding ?? null,
    onboarding_completed_at: existing?.onboarding_completed_at ?? null,
  });
  return personFromRow(saved);
}


/**
 * Persist onboarding answers for a verified account, working identically in the
 * account-access/profiles.json storage fallback and the profiles table path.
 * `"create"` stamps completion; `"edit"` only stamps it when the row has none.
 */
export async function saveOnboarding(
  account: VerifiedAccount,
  answers: OnboardingAnswers,
  mode: "create" | "edit",
): Promise<DirectoryPerson> {
  const email = normalizeEmail(account.email);
  const existing = await findByEmail(email);
  // Previous state is read from the same place it is written (the JSON record
  // in storage mode, the profile columns in table mode), so "edit" never
  // re-stamps the completion time.
  const prior = await readOnboardingRecord(email, existing);

  // Re-validate defensively even though the route already normalized: an
  // inapplicable option (e.g. an A/L stream on a grade-10 student) is dropped.
  const record = toRecord(
    answers,
    mode === "create" || !prior.completedAt ? new Date().toISOString() : prior.completedAt,
  );
  if (!record.onboardingCompleted) {
    throw Object.assign(new Error("Invalid onboarding answers."), { status: 400 });
  }

  await writeOnboardingRecord(email, record);

  const row = existing ?? (await saveRow({
    id: account.uid,
    email,
    name: account.name,
    role: isAdministratorEmail(email) ? "admin" : "student",
    karma: 0,
  }));

  // If the table already carries the columns, mirror the record there too; the
  // JSON record stays the source of truth, so no SQL migration is required.
  if ((await ensureStore()) === "table" && (await tableHasOnboardingColumns())) {
    const mirrored = await rest<ProfileRow[]>(`profiles?email=eq.${encodeURIComponent(email)}`, {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({ onboarding: record.onboarding, onboarding_completed_at: record.completedAt }),
    });
    return personWithOnboarding(mirrored[0] ?? row, record);
  }
  return personWithOnboarding(row, record);
}

export async function adjustKarma(userId: string, delta: number) {
  if (!userId || !delta) return;
  const mode = await ensureStore();
  if (mode === "table") {
    const rows = await rest<ProfileRow[]>(`profiles?id=eq.${encodeURIComponent(userId)}&select=id,karma&limit=1`);
    const current = rows[0];
    if (!current) return;
    await rest(`profiles?id=eq.${encodeURIComponent(userId)}`, {
      method: "PATCH",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ karma: (current.karma ?? 0) + delta }),
    });
    return;
  }
  const rows = await readStoredRows();
  const current = rows.find((item) => item.id === userId);
  if (!current) return;
  current.karma = (current.karma ?? 0) + delta;
  await writeStoredRows(rows);
}

export async function listKarmaLeaders() {
  const people = await listPeople();
  return people
    .filter((person) => person.signedIn)
    .sort((a, b) => b.karma - a.karma || a.name.localeCompare(b.name))
    .slice(0, 10);
}
