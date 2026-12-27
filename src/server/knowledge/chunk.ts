// Measured with Titan: at 1200 characters a fact inside a chunk about something
// else was found 16 times out of 28, and at 600 characters 24 out of 28.
const CHUNK_SIZE = 600;
const CHUNK_OVERLAP = 100;

/** Cleans text extracted from a file so that it can be stored and embedded. */
export function normalizeText(text: string): string {
  return (
    text
      // PostgreSQL rejects NUL characters, which some PDFs contain.
      .replaceAll("\u0000", "")
      .replace(/\r\n?/g, "\n")
      .replace(/[^\S\n]+/g, " ")
      .replace(/ ?\n ?/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim()
  );
}

/** Splits text at the largest natural boundary that yields small pieces. */
function splitIntoPieces(text: string, size: number): string[] {
  if (text.length <= size) return [text];
  for (const boundary of [/(?<=\n\n)/, /(?<=\n)/, /(?<=[.!?] )/, /(?<= )/]) {
    const parts = text.split(boundary);
    if (parts.length > 1) {
      return parts.flatMap((part) => splitIntoPieces(part, size));
    }
  }
  // A single run with no spaces: cut it, without breaking a surrogate pair.
  const characters = Array.from(text);
  const half = Math.ceil(characters.length / 2);
  return [
    ...splitIntoPieces(characters.slice(0, half).join(""), size),
    ...splitIntoPieces(characters.slice(half).join(""), size),
  ];
}

/** Whole words from the end of a chunk, repeated at the start of the next. */
function overlapOf(chunk: string, overlap: number): string {
  if (overlap === 0 || chunk.length <= overlap) return "";
  const tail = chunk.slice(-overlap);
  const firstSpace = tail.search(/\s/);
  return firstSpace === -1 ? "" : tail.slice(firstSpace + 1);
}

/**
 * Splits a document into overlapping chunks, keeping paragraphs and sentences
 * whole when they fit.
 */
export function splitIntoChunks(
  text: string,
  { size = CHUNK_SIZE, overlap = CHUNK_OVERLAP } = {},
): string[] {
  const normalized = normalizeText(text);
  if (!normalized) return [];

  const chunks: string[] = [];
  let current = "";
  // Pieces leave room for the overlap, so no chunk exceeds `size`.
  for (const piece of splitIntoPieces(normalized, size - overlap)) {
    if (current && current.length + piece.length > size) {
      chunks.push(current.trim());
      current = overlapOf(current, overlap);
    }
    current += piece;
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}
