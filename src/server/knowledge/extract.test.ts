import { describe, expect, it } from "vitest";
import { detectKind, extractText } from "./extract";

describe("detectKind", () => {
  it("accepts real PDF and TXT files", () => {
    expect(detectKind("Precios.PDF", Buffer.from("%PDF-1.7 ..."))).toBe("pdf");
    expect(detectKind("faq.txt", Buffer.from("Hola"))).toBe("txt");
  });

  it("rejects files whose content does not match", () => {
    expect(detectKind("fake.pdf", Buffer.from("MZ..."))).toBeNull();
    expect(detectKind("fake.txt", Buffer.from("%PDF-1.7"))).toBeNull();
    expect(detectKind("binary.txt", Buffer.from([1, 0, 2]))).toBeNull();
    expect(detectKind("page.html", Buffer.from("<p>"))).toBeNull();
  });
});

describe("extractText", () => {
  it("reads UTF-8, UTF-16 and Windows-1252 text", async () => {
    const utf16 = Buffer.from("\ufeffcamión", "utf16le");
    const latin = Buffer.from("camión", "latin1");
    expect(await extractText("txt", Buffer.from("camión"))).toBe("camión");
    expect(await extractText("txt", utf16)).toBe("camión");
    expect(await extractText("txt", latin)).toBe("camión");
  });
});
