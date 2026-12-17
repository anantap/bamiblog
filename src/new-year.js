// The end of /miewind/: "New year, new mie." with next year written underneath in noodles, each digit a little
// bundle of them laid along its stroke, wiggling and now and then lying in a loop, like the family tree's.
import { svg } from "./charts.js";
import { cubic, noodle } from "./noodles.js";
import { UNTIL } from "./story.js";

const YEAR = String(Number(UNTIL.slice(0, 4)) + 1);
const DIGIT = { w: 100, h: 160, gap: 44 }; // each digit's box, and the room between them
const STRANDS = 14;
const SPREAD = 2.6; // between the strands
const EDGE = 30; // room around the digits for the bundles' width and loops

// Each digit as one pen stroke in its 100 × 160 box, as points along it (only the digits YEAR needs).
const line = (a, b) => [a, ...cubic(a, a, b, b)];
const STROKES = {
  0: Array.from({ length: 73 }, (_, i) => {
    const a = (i / 72) * 2 * Math.PI - Math.PI / 2;
    return [50 + 42 * Math.cos(a), 80 + 74 * Math.sin(a)];
  }),
  2: [[12, 46], ...cubic([12, 46], [12, 8], [88, -2], [88, 46]), ...cubic([88, 46], [88, 84], [38, 112], [10, 154]), ...line([10, 154], [92, 154]).slice(1)],
  7: [...line([8, 8], [92, 8]), ...cubic([92, 8], [76, 56], [52, 104], [40, 154]).slice(1)],
};

// The same line moved d to its side.
function beside(points, d) {
  return points.map(([x, y], i) => {
    const [ax, ay] = points[Math.max(0, i - 1)], [bx, by] = points[Math.min(points.length - 1, i + 1)];
    const len = Math.hypot(bx - ax, by - ay) || 1;
    return [x - ((by - ay) / len) * d, y + ((bx - ax) / len) * d];
  });
}

export function newYear(host) {
  const width = YEAR.length * DIGIT.w + (YEAR.length - 1) * DIGIT.gap;
  const el = svg("svg", { viewBox: `${-EDGE} ${-EDGE} ${width + 2 * EDGE} ${DIGIT.h + 2 * EDGE}`, class: "new-year", role: "img", "aria-label": YEAR });
  [...YEAR].forEach((digit, i) => {
    const left = i * (DIGIT.w + DIGIT.gap);
    const stroke = STROKES[digit].map(([x, y]) => [left + x, y]);
    for (let k = 0; k < STRANDS; k++) el.append(noodle(beside(stroke, (k - (STRANDS - 1) / 2) * SPREAD), 700 + i * 10 + k));
  });
  host.replaceChildren(el);
}
