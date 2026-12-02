import { isStaffRole } from "@/lib/constants";
import { accountFromRequest, jsonError } from "@/lib/note-access";
import { dismissStoredReport, listOpenReports } from "@/lib/note-store";

export async function GET(request: Request) {
  try {
    const viewer = await accountFromRequest(request, true);
    if (!viewer) return Response.json({ error: "Sign in again to continue." }, { status: 401 });
    if (!isStaffRole(viewer.person.role)) {
      return Response.json({ error: "Only admins and moderators can see reports." }, { status: 403 });
    }
    return Response.json({ reports: await listOpenReports() });
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const viewer = await accountFromRequest(request, true);
    if (!viewer) return Response.json({ error: "Sign in again to continue." }, { status: 401 });
    if (!isStaffRole(viewer.person.role)) {
      return Response.json({ error: "Only admins and moderators can close reports." }, { status: 403 });
    }
    const body = (await request.json()) as { id?: string };
    if (!body.id) return Response.json({ error: "Choose a report." }, { status: 400 });
    await dismissStoredReport(body.id);
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
