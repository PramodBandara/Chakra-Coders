import { enrichStoredNote } from "@/lib/enrich-note";
import { accountFromRequest, jsonError } from "@/lib/note-access";
import { clientNote, createStoredNote, listStoredNotes, readStoredNote } from "@/lib/note-store";

export async function GET(request: Request) {
  try {
    const view = new URL(request.url).searchParams.get("view");
    if (view === "library") {
      const viewer = await accountFromRequest(request, false);
      const notes = await listStoredNotes("library", viewer?.account.uid);
      return Response.json({ notes });
    }
    const viewer = await accountFromRequest(request, true);
    if (!viewer) return Response.json({ error: "Sign in again to continue." }, { status: 401 });
    if (view === "mine") {
      const notes = await listStoredNotes("mine", viewer.account.uid);
      return Response.json({ notes });
    }
    if (view === "pending") {
      if (viewer.person.role !== "admin" && viewer.person.role !== "moderator") {
        return Response.json({ error: "Only admins and moderators can review notes." }, { status: 403 });
      }
      const notes = await listStoredNotes("pending");
      return Response.json({ notes });
    }
    if (view === "all") {
      if (viewer.person.role !== "admin") {
        return Response.json({ error: "Only admins can see every note." }, { status: 403 });
      }
      const notes = await listStoredNotes("all");
      return Response.json({ notes });
    }
    return Response.json({ error: "Unknown note list." }, { status: 400 });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const viewer = await accountFromRequest(request, true);
    if (!viewer) return Response.json({ error: "Sign in again to continue." }, { status: 401 });
    const created = await createStoredNote(viewer.account, await request.formData());
    await enrichStoredNote(created.id);
    const stored = await readStoredNote(created.id);
    const note = stored ? clientNote(stored) : created;
    return Response.json({ id: note.id, note });
  } catch (error) {
    return jsonError(error);
  }
}
