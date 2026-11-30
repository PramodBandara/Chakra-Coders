import { listKarmaLeaders } from "@/lib/directory";
import { jsonError } from "@/lib/note-access";

export async function GET() {
  try {
    const leaders = await listKarmaLeaders();
    return Response.json({
      leaders: leaders.map((person) => ({ name: person.name, karma: person.karma })),
    });
  } catch (error) {
    return jsonError(error);
  }
}
