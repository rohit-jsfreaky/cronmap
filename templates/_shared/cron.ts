/**
 * GitHub Actions schedules, read from workflow YAML (`on.schedule[].cron` and the optional `timezone`), turned into
 * when they really run in the reader's time zone, how often, and what GitHub's docs warn about. Pure except for the
 * YAML parser: the app, the sample script, the templates and the tests share it.
 * Docs: docs.github.com/actions/writing-workflows/choosing-when-your-workflow-runs/events-that-trigger-workflows#schedule
 */
import { parse as parseYaml } from "yaml";

const NAMES: Record<string, number> = { JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12, SUN: 0, MON: 1, TUE: 2, WED: 3, THU: 4, FRI: 5, SAT: 6 };
const RANGES: Array<[number, number]> = [
  [0, 59],
  [0, 23],
  [1, 31],
  [1, 12],
  [0, 7],
];

export type Cron = { minute: Set<number>; hour: Set<number>; dom: Set<number>; month: Set<number>; dow: Set<number>; domAny: boolean; dowAny: boolean };

/** POSIX cron, five fields: lists, ranges, steps, month and day names; 7 is Sunday too. Throws on anything else. */
export function parseCron(expr: string): Cron {
  const f = expr.trim().split(/\s+/);
  if (f.length !== 5) throw new Error(`"${expr}" has ${f.length} fields; cron needs 5 (minute hour day month weekday).`);
  const sets = f.map((field, i) => {
    const [lo, hi] = RANGES[i];
    const out = new Set<number>();
    for (const part of field.toUpperCase().split(",")) {
      const m = part.match(/^(\*|[A-Z0-9]+(?:-[A-Z0-9]+)?)(?:\/(\d+))?$/);
      if (!m) throw new Error(`"${field}" in "${expr}" isn't valid cron.`);
      const num = (s: string) => (s in NAMES ? NAMES[s] : Number(s));
      let a = lo;
      let b = hi;
      if (m[1] !== "*") {
        const [x, y] = m[1].split("-");
        a = num(x);
        b = y !== undefined ? num(y) : m[2] ? hi : a;
      }
      const step = m[2] ? Number(m[2]) : 1;
      if (![a, b, step].every(Number.isInteger) || a < lo || b > hi || a > b || step < 1) throw new Error(`"${field}" in "${expr}" is out of range (${lo}–${hi}).`);
      for (let v = a; v <= b; v += step) out.add(i === 4 && v === 7 ? 0 : v);
    }
    return out;
  });
  return { minute: sets[0], hour: sets[1], dom: sets[2], month: sets[3], dow: sets[4], domAny: f[2] === "*", dowAny: f[4] === "*" };
}

/** The wall-clock parts of an instant in a time zone. */
function parts(ms: number, tz: string) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", weekday: "short" }).formatToParts(ms).map((x) => [x.type, x.value]));
  return { y: Number(p.year), mo: Number(p.month), d: Number(p.day), h: Number(p.hour), mi: Number(p.minute), wd: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday) };
}

/**
 * Does the cron fire at this minute (in the schedule's time zone)? POSIX: when both day-of-month and day-of-week are
 * restricted, either one matching is enough.
 */
export function matches(c: Cron, ms: number, tz = "UTC") {
  const t = parts(ms, tz);
  if (!c.minute.has(t.mi) || !c.hour.has(t.h) || !c.month.has(t.mo)) return false;
  const dom = c.dom.has(t.d);
  const dow = c.dow.has(t.wd);
  return c.domAny && c.dowAny ? true : c.domAny ? dow : c.dowAny ? dom : dom || dow;
}

/**
 * Every firing between two instants. Per UTC hour the zone's wall clock is read once (twice when a half-hour offset
 * carries into the next local hour), so a month of minutes costs about 720 lookups, not 43,200.
 */
export function runs(c: Cron, from: number, to: number, tz = "UTC") {
  const out: number[] = [];
  const day = (t: ReturnType<typeof parts>) => {
    if (!c.month.has(t.mo)) return false;
    const dom = c.dom.has(t.d);
    const dow = c.dow.has(t.wd);
    return c.domAny && c.dowAny ? true : c.domAny ? dow : c.dowAny ? dom : dom || dow;
  };
  for (let h = Math.floor(from / 36e5) * 36e5; h < to; h += 36e5) {
    const a = parts(h, tz);
    const carry = 60 - a.mi; // minutes until the local hour turns
    const b = carry < 60 ? parts(h + carry * 6e4, tz) : a;
    for (let k = 0; k < 60; k++) {
      const t = h + k * 6e4;
      if (t < from || t >= to) continue;
      const local = k < carry ? { ...a, mi: a.mi + k } : { ...b, mi: k - carry };
      if (c.minute.has(local.mi) && c.hour.has(local.h) && day(local)) out.push(t);
    }
  }
  return out;
}

export type Schedule = { workflow: string; file: string; cron: string; timezone?: string; error?: string };

/** Every `on.schedule` entry in a workflow file. `on` may be a string, a list or a map (YAML 1.1 reads `on:` as true). */
export function schedules(file: string, text: string): Schedule[] {
  let doc: Record<string | number, unknown>;
  try {
    doc = (parseYaml(text) ?? {}) as Record<string, unknown>;
  } catch (e) {
    return [{ workflow: file, file, cron: "", error: `YAML: ${(e as Error).message.split("\n")[0]}` }];
  }
  const on = (doc.on ?? doc.true) as unknown;
  if (!on || typeof on !== "object" || Array.isArray(on)) return [];
  const list = (on as Record<string, unknown>).schedule;
  if (!Array.isArray(list)) return [];
  const name = typeof doc.name === "string" ? doc.name : file;
  return list
    .filter((s): s is { cron: string; timezone?: string } => !!s && typeof (s as { cron?: unknown }).cron === "string")
    .map((s) => {
      const out: Schedule = { workflow: name, file, cron: s.cron.trim(), timezone: typeof s.timezone === "string" ? s.timezone : undefined };
      try {
        parseCron(s.cron);
      } catch (e) {
        out.error = (e as Error).message;
      }
      return out;
    });
}

const DAY = 864e5;
const WEEKDAY = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** In words: "Weekdays at 16:20 UTC", "Every 3 hours from 14:20 UTC, weekdays", falling back to the cron itself. */
export function describe(expr: string, tz = "UTC") {
  try {
    const c = parseCron(expr);
    const f = expr.trim().split(/\s+/);
    const days = c.dowAny && c.domAny ? "every day" : c.domAny ? ([...c.dow].sort().join() === "1,2,3,4,5" ? "weekdays" : [...c.dow].sort().map((d) => WEEKDAY[d] + "s").join(", ")) : c.dowAny ? `on day ${[...c.dom].join(", ")} of the month` : "on some days";
    const zone = tz === "UTC" ? "UTC" : tz;
    if (c.minute.size === 1 && c.hour.size <= 3) {
      const m = [...c.minute][0];
      return `${days[0].toUpperCase()}${days.slice(1)} at ${[...c.hour].sort((a, b) => a - b).map((h) => `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`).join(", ")} ${zone}`;
    }
    if (c.minute.size === 1 && f[1].includes("/")) return `Every ${f[1].split("/")[1]} hours at :${String([...c.minute][0]).padStart(2, "0")} (${zone}), ${days}`;
    if (c.minute.size > 1 && c.hour.size === 24) return `Every ${Math.round(60 / c.minute.size)} minutes, ${days}`;
    return `${expr} (${zone})`;
  } catch {
    return expr;
  }
}

export type Flag = { level: "warn" | "info"; text: string };

/** What GitHub's docs warn about, checked against one schedule. */
export function flags(s: Schedule, perMonth: number): Flag[] {
  if (s.error) return [{ level: "warn", text: s.error }];
  const c = parseCron(s.cron);
  const out: Flag[] = [];
  if (c.minute.has(0)) out.push({ level: "warn", text: "Starts on the hour: GitHub's busiest time, when scheduled runs are delayed and can be dropped." });
  const mins = [...c.minute].sort((a, b) => a - b);
  const gap = mins.length > 1 ? Math.min(...mins.slice(1).map((m, i) => m - mins[i]), 60 - mins.at(-1)! + mins[0]) : 60;
  if (c.hour.size === 24 && gap < 5) out.push({ level: "warn", text: "More often than every 5 minutes: GitHub's shortest interval is 5 minutes." });
  if (!c.domAny && !c.dowAny) out.push({ level: "warn", text: "Sets both day of month and weekday: cron runs when either matches, not both." });
  if (perMonth >= 1000) out.push({ level: "info", text: `About ${perMonth.toLocaleString("en-US")} runs a month: check what it costs in Actions minutes.` });
  if (!s.timezone) out.push({ level: "info", text: "Runs in UTC: the local time moves by an hour when the clocks change." });
  return out;
}

export type Row = Schedule & { describe: string; perMonth: number; flags: Flag[]; week: number[] };

/** Every schedule's firings in the week from `start` (an instant), and its runs in 30 days. */
export function analyse(list: Schedule[], start: number): Row[] {
  return list.map((s) => {
    if (s.error) return { ...s, describe: s.cron || "(unreadable)", perMonth: 0, flags: flags(s, 0), week: [] };
    const c = parseCron(s.cron);
    const tz = s.timezone ?? "UTC";
    const month = runs(c, start, start + 30 * DAY, tz).length;
    return { ...s, describe: describe(s.cron, tz), perMonth: month, flags: flags(s, month), week: runs(c, start, start + 7 * DAY, tz) };
  });
}

/** The same minute claimed by several workflows: the busiest starts of the week. */
export function pileups(rows: Row[]) {
  const by = new Map<number, Set<string>>();
  for (const r of rows) for (const t of r.week) by.set(t, (by.get(t) ?? new Set()).add(r.workflow));
  return [...by].filter(([, w]) => w.size >= 3).sort((a, b) => b[1].size - a[1].size || a[0] - b[0]).map(([t, w]) => ({ at: t, count: w.size }));
}

/** Clock label in the reader's zone: "Mon 16:20". */
export const label = (ms: number, tz: string) => {
  const p = parts(ms, tz);
  return `${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][p.wd]} ${String(p.h).padStart(2, "0")}:${String(p.mi).padStart(2, "0")}`;
};
export const slot = (ms: number, tz: string) => {
  const p = parts(ms, tz);
  return { day: (p.wd + 6) % 7, hour: p.h }; // Monday first
};

/** The values the three templates take. */
export function toValues(repo: string, rows: Row[], meta: { date: string; start: number; tz: string; team?: string; pushedAt?: string; isPublic?: boolean }) {
  const grid = Array.from({ length: 7 }, () => Array.from({ length: 24 }, () => 0));
  for (const r of rows) for (const t of r.week) {
    const s = slot(t, meta.tz);
    grid[s.day][s.hour]++;
  }
  const idleDays = meta.pushedAt ? Math.floor((Date.parse(`${meta.date}T12:00:00Z`) - Date.parse(meta.pushedAt)) / DAY) : undefined;
  const piles = pileups(rows);
  const workflows = [...new Set(rows.map((r) => r.workflow))];
  return {
    repo: repo.slice(0, 80),
    team: meta.team?.trim().slice(0, 40) || undefined,
    tz: meta.tz.slice(0, 40),
    date: meta.date,
    weekOf: new Date(meta.start).toISOString().slice(0, 10),
    workflows: workflows.length,
    weekRuns: rows.reduce((n, r) => n + r.week.length, 0),
    monthRuns: rows.reduce((n, r) => n + r.perMonth, 0),
    onTheHour: rows.filter((r) => r.flags.some((f) => f.text.startsWith("Starts on the hour"))).length,
    idleDays,
    idleRisk: !!meta.isPublic && idleDays !== undefined && idleDays >= 45,
    busiest: piles[0] ? { at: label(piles[0].at, meta.tz), count: piles[0].count } : undefined,
    grid,
    rows: rows.slice(0, 40).map((r) => ({
      workflow: r.workflow.slice(0, 60),
      file: r.file.slice(0, 60),
      cron: r.cron.slice(0, 40),
      timezone: r.timezone?.slice(0, 40),
      describe: r.describe.slice(0, 80),
      perMonth: r.perMonth,
      next: r.week[0] !== undefined ? label(r.week[0], meta.tz) : undefined,
      flags: r.flags.slice(0, 4).map((f) => ({ level: f.level, text: f.text.slice(0, 120) })),
    })),
  };
}
