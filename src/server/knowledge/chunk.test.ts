import { describe, expect, it } from "vitest";
import { normalizeText, splitIntoChunks } from "./chunk";

describe("normalizeText", () => {
  it("removes NUL characters and collapses whitespace", () => {
    expect(normalizeText("a\u0000b \t c\r\n\r\n\r\n\r\nd  ")).toBe("ab c\n\nd");
  });
});

describe("splitIntoChunks", () => {
  it("returns nothing for blank text", () => {
    expect(splitIntoChunks(" \n\n ")).toEqual([]);
  });

  it("keeps a short document in one chunk", () => {
    expect(splitIntoChunks("Hola.\n\nAbrimos a las 9.")).toEqual([
      "Hola.\n\nAbrimos a las 9.",
    ]);
  });

  it("never exceeds the size and loses no words", () => {
    const words = Array.from({ length: 3000 }, (_, i) => `palabra${i}`);
    const text = words
      .map((word, i) => (i % 40 === 39 ? `${word}.\n\n` : `${word} `))
      .join("");
    const chunks = splitIntoChunks(text, { size: 500, overlap: 80 });
    expect(
      Math.max(...chunks.map((chunk) => chunk.length)),
    ).toBeLessThanOrEqual(500);
    const seen = new Set(chunks.join(" ").match(/palabra\d+/g));
    expect(seen.size).toBe(words.length);
  });

  it("repeats the end of a chunk at the start of the next", () => {
    const text = Array.from({ length: 100 }, (_, i) => `w${i}`).join(" ");
    const [first, second] = splitIntoChunks(text, { size: 100, overlap: 20 });
    expect(first.endsWith(second.split(" ")[0])).toBe(false);
    expect(first).toContain(second.split(" ")[0]);
  });

  it("splits text without spaces and keeps emoji whole", () => {
    const text = "😀".repeat(1000);
    const chunks = splitIntoChunks(text, { size: 100, overlap: 0 });
    expect(chunks.join("")).toBe(text);
    expect(chunks.every((chunk) => chunk.isWellFormed())).toBe(true);
  });
});
