import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Checks that a notification comes from Mercado Pago. It signs the `data.id` of
 * the URL, the request id and a timestamp with the secret of the application,
 * and leaves out the values that the notification does not have.
 */
export function isValidSignature(
  { headers, url }: Pick<Request, "headers" | "url">,
  secret: string,
): boolean {
  const signature = new Map(
    (headers.get("x-signature") ?? "").split(",").map((part) => {
      const [key, value = ""] = part.split("=", 2);
      return [key.trim(), value.trim()] as const;
    }),
  );
  const timestamp = signature.get("ts");
  const received = Buffer.from(signature.get("v1") ?? "");
  if (!timestamp || received.length === 0) return false;

  const dataId = new URL(url).searchParams.get("data.id")?.toLowerCase();
  const requestId = headers.get("x-request-id");
  const manifest = [
    dataId && `id:${dataId};`,
    requestId && `request-id:${requestId};`,
    `ts:${timestamp};`,
  ]
    .filter(Boolean)
    .join("");

  const expected = Buffer.from(
    createHmac("sha256", secret).update(manifest).digest("hex"),
  );
  return (
    expected.length === received.length && timingSafeEqual(expected, received)
  );
}
