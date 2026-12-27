import "server-only";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { getSession, getWorkspace, type Workspace } from "./workspace";

/** An expected failure whose message is safe to show to the user. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly headers?: HeadersInit,
  ) {
    super(message);
  }
}

/** Runs a route handler and turns anything it throws into a JSON error. */
export async function handle(run: () => Promise<Response>): Promise<Response> {
  try {
    return await run();
  } catch (error) {
    // Next.js throws to stop prerendering when a handler reads the request.
    unstable_rethrow(error);
    if (error instanceof ApiError) {
      return Response.json(
        { error: error.message },
        { status: error.status, headers: error.headers },
      );
    }
    if (error instanceof z.ZodError) {
      return Response.json(
        { error: error.issues[0]?.message ?? "Datos inválidos" },
        { status: 400 },
      );
    }
    console.error(error);
    return Response.json(
      { error: "Algo salió mal. Inténtalo de nuevo." },
      { status: 500 },
    );
  }
}

/** Like `handle`, for endpoints that need a signed-in member of a company. */
export function handlePrivate(
  run: (workspace: Workspace) => Promise<Response>,
): Promise<Response> {
  return handle(async () => {
    if (!(await getSession())) {
      throw new ApiError(401, "Tu sesión expiró. Vuelve a iniciar sesión.");
    }
    const workspace = await getWorkspace();
    if (!workspace) throw new ApiError(403, "Primero crea tu empresa.");
    return run(workspace);
  });
}

export async function readJson<T extends z.ZodType>(
  request: Request,
  schema: T,
): Promise<z.infer<T>> {
  const body = await request.json().catch(() => {
    throw new ApiError(400, "El cuerpo de la solicitud no es válido.");
  });
  return schema.parse(body);
}

/** Validates an id taken from the URL; a malformed one is just not found. */
export function parseId(id: string): string {
  const result = z.uuid().safeParse(id);
  if (!result.success) throw new ApiError(404, "No encontrado.");
  return result.data;
}
