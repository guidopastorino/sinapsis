import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { organizationSchema } from "@/lib/schemas";
import { ApiError, handle, handlePrivate, readJson } from "@/server/api";
import { auth } from "@/server/auth";
import { getSession } from "@/server/workspace";

/** Maps the auth library's errors to messages for the user. */
function toApiError(error: unknown): unknown {
  if (!(error instanceof APIError)) return error;
  const code = String(error.body?.code ?? "");
  if (/ORGANIZATION_(SLUG_ALREADY_TAKEN|ALREADY_EXISTS)/.test(code)) {
    return new ApiError(409, "Ese enlace ya está en uso. Elige otro.");
  }
  if (code.includes("MAXIMUM_NUMBER_OF_ORGANIZATIONS")) {
    return new ApiError(403, "Ya tienes una empresa creada.");
  }
  if (error.statusCode === 403) {
    return new ApiError(403, "Solo el propietario puede cambiar estos datos.");
  }
  return error.statusCode < 500
    ? new ApiError(error.statusCode, error.message)
    : error;
}

export function GET() {
  return handlePrivate(async (workspace) => Response.json(workspace));
}

export function POST(request: Request) {
  return handle(async () => {
    if (!(await getSession())) {
      throw new ApiError(401, "Tu sesión expiró. Vuelve a iniciar sesión.");
    }
    const body = await readJson(request, organizationSchema);
    try {
      const created = await auth.api.createOrganization({
        body,
        headers: await headers(),
      });
      return Response.json({ id: created?.id }, { status: 201 });
    } catch (error) {
      throw toApiError(error);
    }
  });
}

export function PATCH(request: Request) {
  return handlePrivate(async (workspace) => {
    const data = await readJson(request, organizationSchema);
    try {
      await auth.api.updateOrganization({
        body: { organizationId: workspace.id, data },
        headers: await headers(),
      });
      return Response.json({ ...workspace, ...data });
    } catch (error) {
      throw toApiError(error);
    }
  });
}
