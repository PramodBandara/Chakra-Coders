import { accountFromRequest, jsonError } from "@/lib/note-access";
import { listStoredSavedNotes, saveStoredNote, unsaveStoredNote } from "@/lib/note-store";

async function requestNoteId(request: Request) {
  const body = (await request.json()) as { noteId?: unknown };
  const noteId = typeof body.noteId === "string" ? body.noteId.trim() : "";
  if (!noteId || noteId.length > 128) {
    throw Object.assign(new Error("Choose a valid note."), { status: 400 });
  }
  return noteId;
}

export async function GET(request: Request) {
  try {
    const viewer = await accountFromRequest(request, true);
    if (!viewer) return Response.json({ error: "Sign in again to continue." }, { status: 401 });
    const notes = await listStoredSavedNotes(viewer.account.uid);
    return Response.json({ notes });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const viewer = await accountFromRequest(request, true);
    if (!viewer) return Response.json({ error: "Sign in again to continue." }, { status: 401 });
    const noteId = await requestNoteId(request);
    const result = await saveStoredNote(viewer.account.uid, noteId);
    return Response.json(result);
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const viewer = await accountFromRequest(request, true);
    if (!viewer) return Response.json({ error: "Sign in again to continue." }, { status: 401 });
    const noteId = await requestNoteId(request);
    const result = await unsaveStoredNote(viewer.account.uid, noteId);
    return Response.json(result);
  } catch (error) {
    return jsonError(error);
  }
}
