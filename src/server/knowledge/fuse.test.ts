import { expect, it } from "vitest";
import { fuseRankings } from "./fuse";

it("puts what both rankings agree on first", () => {
  expect(
    fuseRankings([
      ["a", "b", "c"],
      ["b", "d"],
    ]),
  ).toEqual(["b", "a", "d", "c"]);
});

it("keeps the best of each ranking near the top", () => {
  const meaning = Array.from({ length: 30 }, (_, index) => `m${index}`);
  expect(fuseRankings([meaning, ["word"]]).indexOf("word")).toBeLessThan(2);
  expect(fuseRankings([[], []])).toEqual([]);
});
