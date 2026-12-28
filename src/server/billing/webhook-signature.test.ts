import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { isValidSignature } from "./webhook-signature";

const SECRET = "test-secret";
const URL = "https://example.com/api/webhooks/mercadopago?data.id=ABC123";

function signed(manifest: string, url = URL, requestId: string | null = "r-1") {
  const hash = createHmac("sha256", SECRET).update(manifest).digest("hex");
  const headers = new Headers({ "x-signature": `ts=1704908010,v1=${hash}` });
  if (requestId) headers.set("x-request-id", requestId);
  return { headers, url };
}

describe("isValidSignature", () => {
  it("accepts a signed notification, with the id in lowercase", () => {
    const request = signed("id:abc123;request-id:r-1;ts:1704908010;");
    expect(isValidSignature(request, SECRET)).toBe(true);
  });

  it("leaves out the values that are missing", () => {
    const request = signed(
      "ts:1704908010;",
      "https://example.com/api/webhooks/mercadopago",
      null,
    );
    expect(isValidSignature(request, SECRET)).toBe(true);
  });

  it("rejects another id, another secret or no signature", () => {
    const request = signed("id:abc123;request-id:r-1;ts:1704908010;");
    const otherId = { ...request, url: URL.replace("ABC123", "XYZ") };
    expect(isValidSignature(otherId, SECRET)).toBe(false);
    expect(isValidSignature(request, "other")).toBe(false);
    expect(isValidSignature({ url: URL, headers: new Headers() }, SECRET)).toBe(
      false,
    );
  });
});
