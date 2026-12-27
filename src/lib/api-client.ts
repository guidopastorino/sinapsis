export class ApiRequestError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Calls our API and throws an error with a message ready to show. */
export async function api<T>(
  path: string,
  { json, ...init }: RequestInit & { json?: unknown } = {},
): Promise<T> {
  const response = await fetch(path, {
    ...init,
    ...(json !== undefined && {
      body: JSON.stringify(json),
      headers: { "Content-Type": "application/json" },
    }),
  }).catch(() => {
    throw new ApiRequestError(0, "Sin conexión. Revisa tu internet.");
  });

  if (!response.ok) {
    if (response.status === 401) window.location.assign("/login");
    const body = await response.json().catch(() => null);
    throw new ApiRequestError(
      response.status,
      body?.error ?? "Algo salió mal. Inténtalo de nuevo.",
    );
  }
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}
