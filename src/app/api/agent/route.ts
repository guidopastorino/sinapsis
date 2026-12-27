import { eq } from "drizzle-orm";
import { db } from "@/db";
import { agent } from "@/db/schema";
import { agentPatchSchema } from "@/lib/schemas";
import { agentColumns } from "@/server/agents";
import { ApiError, handlePrivate, readJson } from "@/server/api";

export function GET() {
  return handlePrivate(async (workspace) => {
    const [row] = await db
      .select(agentColumns)
      .from(agent)
      .where(eq(agent.organizationId, workspace.id));
    if (!row) throw new ApiError(404, "No encontrado.");
    return Response.json(row);
  });
}

export function PATCH(request: Request) {
  return handlePrivate(async (workspace) => {
    const data = await readJson(request, agentPatchSchema);
    if (Object.keys(data).length === 0) {
      throw new ApiError(400, "No hay cambios para guardar.");
    }
    const [row] = await db
      .update(agent)
      .set(data)
      .where(eq(agent.organizationId, workspace.id))
      .returning(agentColumns);
    if (!row) throw new ApiError(404, "No encontrado.");
    return Response.json(row);
  });
}
