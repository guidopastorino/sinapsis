import { extractText as extractPdfText } from "unpdf";

export type DocumentKind = "pdf" | "txt";

/** A problem with the file itself, explained to the person who uploaded it. */
export class DocumentError extends Error {}

/** Checks the real content of the file, not only its extension. */
export function detectKind(name: string, data: Buffer): DocumentKind | null {
  const extension = name.toLowerCase().split(".").pop();
  const isPdf = data.subarray(0, 1024).includes("%PDF-");
  if (extension === "pdf") return isPdf ? "pdf" : null;
  if (extension === "txt") {
    const isUtf16 = data[0] === 0xff || data[0] === 0xfe;
    return !isPdf && (isUtf16 || !data.includes(0)) ? "txt" : null;
  }
  return null;
}

function decodeText(data: Buffer): string {
  if (data[0] === 0xff && data[1] === 0xfe) {
    return new TextDecoder("utf-16le").decode(data);
  }
  if (data[0] === 0xfe && data[1] === 0xff) {
    return new TextDecoder("utf-16be").decode(data);
  }
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(data);
  } catch {
    // Older Windows editors save accents in this encoding.
    return new TextDecoder("windows-1252").decode(data);
  }
}

export async function extractText(
  kind: DocumentKind,
  data: Buffer,
): Promise<string> {
  if (kind === "txt") return decodeText(data);
  try {
    // PDF.js takes ownership of the bytes, so give it a copy.
    const { text } = await extractPdfText(new Uint8Array(data));
    return text.join("\n\n");
  } catch (error) {
    console.error("PDF extraction failed:", error);
    throw new DocumentError(
      "No pudimos leer el PDF. Puede estar dañado o protegido con contraseña.",
    );
  }
}
