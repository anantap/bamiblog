import { describe, expect, it } from "vitest";
import { storyLines } from "../src/story.js";

const pack = (number, date, brand, flavour, country) => ({ number, date, brand, flavour, country });

describe("storyLines", () => {
  it("tells the year from the first pack to the latest", () => {
    const lines = storyLines([
      pack(3, "2026-03-01", "Nongshim", "Shin Ramyun", "KR"),
      pack(1, "2025-10-07", "Indomie", "Mi Goreng", "ID"),
      pack(2, "2025-11-02", "Indomie", "Soto Mie", "ID"),
      pack(4, "2026-10-03", "Indomie", "Mi Goreng", "ID"),
    ], "2027-01-05");
    expect(lines.start).toBe("It started with a pan, a stove, 300ml water and an idea.");
    expect(lines.map).toBe("Then came 4 noodles from 2 countries, most of them from Indonesia.");
    expect(lines.brands).toBe("2 brands, 3 flavours. Some only once, some again and again.");
    expect(lines.estate).toBe("Indomie alone took up 75% of the year.");
    expect(lines.every).toBe("And here they all are, 4 packs.");
    expect(lines.end).toBe("The last noodle of the year.");
    expect([lines.first.number, lines.last.number]).toEqual([1, 4]);
    expect(lines.meters).toBe("All together, that's 200 meters of noodles.");
    expect(lines.soup).toBe("And 1 liter of soup: enough to cool an AI data center for less than a second.");
  });

  it("says when no country has more than half", () => {
    const lines = storyLines([pack(1, "2025-10-07", "Mama", "Tom Yum", "TH"), pack(2, "2025-10-08", "Nissin", "", "JP"), pack(3, "2025-10-09", "Nissin", "", "JP"), pack(4, "2025-10-10", "Shin", "", "KR")]);
    expect(lines.map).toBe("Then came 4 noodles from 3 countries, the most from Japan.");
  });

  it("calls the last noodle the latest so far until the year is over", () => {
    const year = [pack(1, "2025-10-07", "Indomie", "", "ID"), pack(2, "2026-12-20", "Nissin", "", "JP")];
    expect(storyLines(year, "2026-12-22").end).toBe("The latest noodle, so far.");
    expect(storyLines(year, "2026-12-31").end).toBe("The latest noodle, so far.");
    expect(storyLines(year, "2027-01-01").end).toBe("The last noodle of the year.");
  });

  it("tells a year of one pack, and nothing at all without noodles", () => {
    const lines = storyLines([pack(1, "2025-10-07", "Indomie", "", "ID")]);
    expect(lines.map).toBe("Then came 1 noodle, all of them from Indonesia.");
    expect(lines.brands).toBe("1 brand, 1 flavour. Some only once, some again and again.");
    expect(lines.estate).toBe("Indomie took up the whole year.");
    expect(lines.every).toBe("And here they all are, 1 pack.");
    expect(storyLines([])).toBeNull();
  });

  it("puts the soup in an AI data center", () => {
    const year = (n, flavour) => Array.from({ length: n }, (_, i) => pack(i + 1, "2025-10-07", "Mama", flavour, "TH"));
    expect(storyLines(year(365, "Tom Yum")).soup).toBe("And 164 liters of soup: enough to cool an AI data center for 7 seconds.");
    expect(storyLines(year(1000, "Tom Yum")).soup).toBe("And 450 liters of soup: enough to cool an AI data center for 19 seconds.");
    expect(storyLines(year(50, "Tom Yum")).soup).toBe("And 23 liters of soup: enough to cool an AI data center for 1 second.");
    expect(storyLines(year(3, "Mi Goreng")).soup).toBe("And not a drop of soup.");
  });
});
