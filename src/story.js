// The story of the year on /miewind/: how it started, then a sentence ahead of each part, worked out from the
// noodles so it stays true as more come in, and the last noodle of the year at the end.
import { brands, facts } from "./facts.js";
import { formatDate, padNumber, title } from "./format.js";
import { byCountry } from "./map-data.js";

const names = new Intl.DisplayNames(["en"], { type: "region" });
const plural = (n, word) => `${n.toLocaleString("en")} ${n === 1 ? word : `${word}s`}`;
const pack = ({ brand, flavour }) => [brand, flavour].filter(Boolean).join(" ") || "noodles";

// Water a big AI data center goes through for cooling, in liters a second: about 2 million liters a day.
export const DATA_CENTER = 2_000_000 / 86_400;

// How long the soup would cool one for, in whole seconds.
export const coolingSeconds = (liters) => Math.round(liters / DATA_CENTER);

// The Miewind is the year up to and including this day: noodles after it are next year's.
export const UNTIL = "2026-12-31";

// Today, as YYYY-MM-DD where the reader is.
const localToday = () => new Date().toLocaleDateString("sv");

// The sentences, by the part they open; null with no noodles. Until the year is over, its last noodle is only the
// latest so far.
export function storyLines(entries, today = localToday()) {
  if (!entries.length) return null;
  const byNumber = [...entries].sort((a, b) => a.number - b.number);
  const first = byNumber[0], last = byNumber.at(-1);
  const countries = [...byCountry(entries)].sort((a, b) => b[1].length - a[1].length);
  const all = brands(entries);
  const top = all[0];
  const { flavours, meters, liters } = facts(entries);
  const counted = countries.reduce((n, [, list]) => n + list.length, 0);
  let map = "";
  if (countries.length === 1) map = `Then came ${plural(counted, "noodle")}, all of them from ${names.of(countries[0][0])}.`;
  else if (countries.length > 1) {
    const most = countries[0][1].length > counted / 2 ? "most of them" : "the most";
    map = `Then came ${plural(counted, "noodle")} from ${countries.length} countries, ${most} from ${names.of(countries[0][0])}.`;
  }
  return {
    start: "It started with a pan, a stove, 300ml water and an idea.",
    map,
    brands: `${plural(all.length, "brand")}, ${plural(flavours, "flavour")}. Some only once, some again and again.`,
    meters: `All together, that's ${meters.toLocaleString("en")} meters of noodles.`,
    soup: !liters ? "And not a drop of soup." : `And ${plural(liters, "liter")} of soup: enough to cool an AI data center for ${coolingSeconds(liters) ? plural(coolingSeconds(liters), "second") : "less than a second"}.`,
    estate: all.length > 1 ? `${top.brand} alone took up ${Math.round((top.count / entries.length) * 100)}% of the year.` : `${top.brand} took up the whole year.`,
    every: `And here they all are, ${plural(entries.length, "pack")}.`,
    end: today <= UNTIL ? "The latest noodle, so far." : "The last noodle of the year.",
    first,
    last,
  };
}


// "…again and again." goes on: and again, and again, each one smaller than the one before, trailing off.
const AGAINS = 8;

function againAndAgain(el, line) {
  if (!line.endsWith(" and again.")) return (el.textContent = line);
  const words = line.slice(0, -" and again.".length);
  const fading = Array.from({ length: AGAINS }, (_, k) => {
    const span = document.createElement("span");
    span.textContent = k === AGAINS - 1 ? " and again…" : " and again";
    span.style.fontSize = `${Math.round(100 * 0.8 ** (k + 1))}%`;
    return span;
  });
  el.replaceChildren(words, ...fading);
  el.setAttribute("aria-label", line);
}

export function tell(entries) {
  const lines = storyLines(entries);
  if (!lines) return;
  const text = (id, value) => (document.getElementById(id).textContent = value);
  text("story-start", lines.start);
  // Pack #1 at the start, and the newest at the end (when there's more than one).
  const show = (which, entry) => {
    Object.assign(document.getElementById(`${which}-photo`), { src: entry.photo, alt: title(entry) });
    text(`${which}-number`, `#${padNumber(entry.number)} ${pack(entry)} · ${formatDate(entry.date)}`);
  };
  show("first", lines.first);
  show("last", lines.last);
  text("story-end", lines.end);
  document.getElementById("last-one").hidden = lines.last === lines.first;
  text("story-map", lines.map);
  againAndAgain(document.getElementById("story-brands"), lines.brands);
  text("story-estate", lines.estate);
  text("story-meters", lines.meters);
  text("story-soup", lines.soup);
  text("story-every", lines.every);
  document.getElementById("day-one").hidden = false;
}
