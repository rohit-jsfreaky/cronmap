import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { analyse, describe, flags, parseCron, pileups, runs, schedules, toValues } from "../templates/_shared/cron.ts";

const mon = Date.parse("2026-11-30T00:00:00Z"); // a Monday

test("cron fields: lists, ranges, steps, names, 7 = Sunday; bad input refused", () => {
  const c = parseCron("20 14-23/3 * JAN-MAR MON-FRI");
  assert.deepEqual([...c.hour], [14, 17, 20, 23]);
  assert.deepEqual([...c.month], [1, 2, 3]);
  assert.deepEqual([...parseCron("0 0 * * 7").dow], [0]);
  assert.throws(() => parseCron("61 * * * *"), /out of range/);
  assert.throws(() => parseCron("* * * *"), /5/);
});

test("runs: UTC, a named zone, and a half-hour zone", () => {
  assert.equal(runs(parseCron("20 16 * * 1"), mon, mon + 7 * 864e5).length, 1);
  assert.deepEqual(runs(parseCron("30 5 * * 1"), mon, mon + 7 * 864e5, "America/New_York").map((t) => new Date(t).toISOString()), ["2026-11-30T10:30:00.000Z"]);
  assert.deepEqual(runs(parseCron("15 9 * * *"), mon, mon + 864e5, "Asia/Kolkata").map((t) => new Date(t).toISOString()), ["2026-11-30T03:45:00.000Z"]);
});

test("POSIX: day of month OR weekday when both are set", () => {
  const n = runs(parseCron("0 12 1 * 1"), mon, mon + 7 * 864e5); // Mon 30 Nov and Tue 1 Dec
  assert.equal(n.length, 2);
});

test("schedules from YAML, with the timezone option and `on` read as true", () => {
  const s = schedules("a.yml", "name: Nightly\non:\n  schedule:\n    - cron: '0 3 * * *'\n      timezone: Europe/Berlin\n    - cron: 'bad'\n");
  assert.equal(s.length, 2);
  assert.equal(s[0].timezone, "Europe/Berlin");
  assert.match(s[1].error!, /fields/);
  assert.equal(schedules("b.yml", "on: push\n").length, 0);
});

test("flags: on the hour, faster than 5 minutes, both day fields", () => {
  const f = (cron: string) => flags({ workflow: "w", file: "w.yml", cron }, 0).map((x) => x.text);
  assert.ok(f("0 * * * *").some((t) => t.startsWith("Starts on the hour")));
  assert.ok(f("*/2 * * * *").some((t) => t.includes("5 minutes")));
  assert.ok(f("15 3 1 * 1").some((t) => t.includes("either matches")));
  assert.equal(describe("20 16 * * 1-5"), "Weekdays at 16:20 UTC");
});

test("the real sample: github/docs piles 26 workflows onto Monday 16:20 UTC", () => {
  const s = JSON.parse(readFileSync(new URL("../public/samples/github-docs.json", import.meta.url), "utf8"));
  const rows = analyse(s.files.flatMap((f: { name: string; text: string }) => schedules(f.name, f.text)), mon);
  assert.equal(rows.length, 27);
  assert.equal(pileups(rows)[0].count, 26);
  const v = toValues(s.repo, rows, { date: "2026-11-28", start: mon, tz: "America/Los_Angeles" });
  assert.deepEqual(v.busiest, { at: "Mon 08:20", count: 26 });
  assert.equal(v.onTheHour, 0);
});
