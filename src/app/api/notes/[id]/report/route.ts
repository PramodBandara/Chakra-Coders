import { REPORT_REASONS } from "@/lib/constants";
import { accountFromRequest, jsonError } from "@/lib/note-access";
import { reportStoredNote } from "@/lib/note-store";

type Context = { params: Promise<{ id: string }> };

const reasons = new Set<string>(REPORT_REASONS);

export async function POST(request: Request, context: Context) {
  try {
    const viewer = await accountFromRequest(request, true);
    if (!viewer) return Response.json({ error: "Sign in to report a note." }, { status: 401 });
    const { id } = await context.params;
    const body = (await request.json()) as { reason?: string; detail?: string };
    const reason = body.reason?.trim() ?? "";
    const detail = body.detail?.trim() ?? "";
    if (!reasons.has(reason)) return Response.json({ error: "Choose a reason." }, { status: 400 });
    if (detail.length > 300) return Response.json({ error: "Keep the detail under 300 characters." }, { status: 400 });
    await reportStoredNote(viewer.account.uid, id, reason, detail);
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
