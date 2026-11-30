import { accountFromRequest, jsonError } from "@/lib/note-access";
import { rateStoredNote } from "@/lib/note-store";

type Context = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: Context) {
  try {
    const viewer = await accountFromRequest(request, true);
    if (!viewer) return Response.json({ error: "Sign in again to continue." }, { status: 401 });
    const { id } = await context.params;
    const body = (await request.json()) as { score?: number };
    const result = await rateStoredNote(viewer.account.uid, id, Number(body.score));
    return Response.json(result);
  } catch (error) {
    return jsonError(error);
  }
}
