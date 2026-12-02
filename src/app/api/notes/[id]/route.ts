import { isStaffRole } from "@/lib/constants";
import { enrichStoredNote } from "@/lib/enrich-note";
import { accountFromRequest, canReadNote, jsonError } from "@/lib/note-access";
import {
  clientNote,
  deleteStoredNote,
  moderateStoredNote,
  myRatingFor,
  readStoredNote,
  resubmitStoredNote,
  viewerReportedNote,
} from "@/lib/note-store";

type Context = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const note = await readStoredNote(id);
    if (!note) return Response.json({ error: "This note is not in the library." }, { status: 404 });
    const viewer = await accountFromRequest(request, false);
    const access = viewer ? { uid: viewer.account.uid, role: viewer.person.role } : null;
    if (!canReadNote(note, access)) {
      return Response.json({ error: "This note is not public yet." }, { status: 403 });
    }
    return Response.json({
      note: clientNote(note),
      myRating: await myRatingFor(id, viewer?.account.uid),
      reported: await viewerReportedNote(id, viewer?.account.uid),
    });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request, context: Context) {
  try {
    const viewer = await accountFromRequest(request, true);
    if (!viewer) return Response.json({ error: "Sign in again to continue." }, { status: 401 });
    const { id } = await context.params;
    const resubmitted = await resubmitStoredNote(viewer.account, id, await request.formData());
    await enrichStoredNote(resubmitted.id);
    const stored = await readStoredNote(resubmitted.id);
    return Response.json({ note: stored ? clientNote(stored) : resubmitted });
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(request: Request, context: Context) {
  try {
    const viewer = await accountFromRequest(request, true);
    if (!viewer) return Response.json({ error: "Sign in again to continue." }, { status: 401 });
    if (!isStaffRole(viewer.person.role)) {
      return Response.json({ error: "Only admins and moderators can review notes." }, { status: 403 });
    }
    const { id } = await context.params;
    const body = (await request.json()) as { decision?: string; declineReason?: string };
    if (body.decision !== "approved" && body.decision !== "declined") {
      return Response.json({ error: "Choose accept or decline." }, { status: 400 });
    }
    const note = await moderateStoredNote(id, body.decision, body.declineReason);
    return Response.json({ note });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(request: Request, context: Context) {
  try {
    const viewer = await accountFromRequest(request, true);
    if (!viewer) return Response.json({ error: "Sign in again to continue." }, { status: 401 });
    const { id } = await context.params;
    const note = await readStoredNote(id);
    if (!note) return Response.json({ error: "This note is no longer available." }, { status: 404 });
    const isAdmin = viewer.person.role === "admin";
    const isOwner = note.uploaderId === viewer.account.uid;
    if (!isAdmin && !isOwner) {
      return Response.json({ error: "You can only delete your own notes." }, { status: 403 });
    }
    await deleteStoredNote(id);
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
