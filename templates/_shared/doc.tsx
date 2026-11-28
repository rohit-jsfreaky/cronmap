/**
 * What every Cronmap template shares: the fields (a repo's schedules, the week as a 7 × 24 grid of run counts in the
 * reader's time zone, the flags), a terminal-calm look (violet heat on white, Space Mono for times) and the heat grid.
 */
import { Column, Row, Text, defineTheme, prop } from "@hyper-elements/react";
import sample from "./example.ts";

export const fields = {
  repo: prop.text({ label: "Repository", required: true, maxLength: 80 }),
  team: prop.text({ label: "Team", maxLength: 40 }),
  tz: prop.text({ label: "Time zone (IANA)", required: true, maxLength: 40 }),
  date: prop.date({ label: "Made on", required: true }),
  weekOf: prop.date({ label: "Week of", required: true }),
  workflows: prop.number({ label: "Scheduled workflows", required: true, min: 0, integer: true }),
  weekRuns: prop.number({ label: "Runs this week", required: true, min: 0, integer: true }),
  monthRuns: prop.number({ label: "Runs in 30 days", required: true, min: 0, integer: true }),
  onTheHour: prop.number({ label: "Schedules on the hour", required: true, min: 0, integer: true }),
  idleDays: prop.number({ label: "Days since the last push", min: 0, integer: true }),
  idleRisk: prop.boolean({ label: "Near GitHub's 60-day pause" }),
  busiest: prop.object({ at: prop.text({ label: "When", required: true, maxLength: 12 }), count: prop.number({ label: "Workflows starting", required: true, min: 0, integer: true }) }, { label: "Busiest minute" }),
  grid: prop.list(prop.list(prop.number({ label: "Runs", min: 0, integer: true }), { label: "Hours", min: 24, max: 24 }), { label: "Week grid (Monday first)", required: true, min: 7, max: 7 }),
  rows: prop.list(
    prop.object(
      {
        workflow: prop.text({ label: "Workflow", required: true, maxLength: 60 }),
        file: prop.text({ label: "File", required: true, maxLength: 60 }),
        cron: prop.text({ label: "Cron", maxLength: 40 }),
        timezone: prop.text({ label: "Schedule time zone", maxLength: 40 }),
        describe: prop.text({ label: "In words", required: true, maxLength: 80 }),
        perMonth: prop.number({ label: "Runs in 30 days", required: true, min: 0, integer: true }),
        next: prop.text({ label: "First run this week", maxLength: 12 }),
        flags: prop.list(prop.object({ level: prop.choice(["warn", "info"], { label: "Level", required: true }), text: prop.text({ label: "Flag", required: true, maxLength: 120 }) }, { label: "Flag" }), { label: "Flags", max: 4 }),
      },
      { label: "Schedule" },
    ),
    { label: "Schedules", required: true, max: 40 },
  ),
};

export type FlagV = { level: "warn" | "info"; text: string };
export type RowV = { workflow: string; file: string; cron?: string; timezone?: string; describe: string; perMonth: number; next?: string; flags: FlagV[] };
export type Values = { repo: string; team?: string; tz: string; date: string; weekOf: string; workflows: number; weekRuns: number; monthRuns: number; onTheHour: number; idleDays?: number; idleRisk?: boolean; busiest?: { at: string; count: number }; grid: number[][]; rows: RowV[] };

/** The sample: github/docs, seen from California. */
export const example = sample as unknown as Values;

/* ---------- look ---------- */

export const INK = "#111827";
export const INK2 = "#374151";
export const MUTED = "#5B6170";
export const LINE = "#E3E5EA";
export const WASH = "#F5F5F8";
export const PAPER = "#FFFFFF";
export const VIOLET = "#5B21B6";
export const HEAT = ["#F5F5F8", "#E9E3FB", "#CDBDF6", "#9C7AE8", "#6D3FD0", "#4C1D95"];
export const WARN = "#B45309";
export const WARN_SOFT = "#FEF3E2";

export const SANS = "'Titillium Web', 'Helvetica Neue', Arial, sans-serif";
export const MONO = "'Space Mono', Menlo, Consolas, monospace";

export const FONT_FILES = [
  { family: "Titillium Web", src: "../fonts/TitilliumWeb-Regular.ttf", weight: 400 },
  { family: "Titillium Web", src: "../fonts/TitilliumWeb-SemiBold.ttf", weight: 600 },
  { family: "Titillium Web", src: "../fonts/TitilliumWeb-Bold.ttf", weight: 700 },
  { family: "Space Mono", src: "../fonts/SpaceMono-Regular.ttf", weight: 400 },
  { family: "Space Mono", src: "../fonts/SpaceMono-Bold.ttf", weight: 700 },
];
// The email loads its fonts from a CDN (Fontsource, OFL); clients that block web fonts fall back to Helvetica/Arial.
const CDN = "https://cdn.jsdelivr.net/npm/@fontsource";
export const FONT_URLS = [
  { family: "Titillium Web", src: `${CDN}/titillium-web@5.2.7/files/titillium-web-latin-400-normal.woff2`, weight: 400 },
  { family: "Titillium Web", src: `${CDN}/titillium-web@5.2.7/files/titillium-web-latin-700-normal.woff2`, weight: 700 },
  { family: "Space Mono", src: `${CDN}/space-mono@5.2.7/files/space-mono-latin-400-normal.woff2`, weight: 400 },
];

export const theme = defineTheme({
  colors: { background: WASH, foreground: INK, primary: VIOLET, primaryForeground: PAPER, muted: MUTED, border: LINE, paper: PAPER },
  fonts: { body: SANS, heading: SANS },
  fontSizes: { body: 16 },
  lineHeights: { body: 1.5 },
  elements: { Heading: { fontWeight: 700, letterSpacing: -0.2, lineHeight: 1.15, by: { level: { 1: { fontSize: 28, mobile: { fontSize: 24 } }, 2: { fontSize: 20 } } } } },
  styles: {
    label: { fontFamily: SANS, fontWeight: 700, fontSize: 12, letterSpacing: 1, textTransform: "uppercase", color: MUTED },
    card: { backgroundColor: PAPER, padding: 26, gap: 16, border: `1px solid ${LINE}` },
  },
});

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const longDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const heat = (n: number, max: number) => (n ? HEAT[Math.min(HEAT.length - 1, 1 + Math.floor(((n - 1) / Math.max(1, max - 1)) * (HEAT.length - 2)))] : HEAT[0]);
export const warned = (v: Values) => v.rows.filter((r) => r.flags.some((f) => f.level === "warn"));

/** The week as 7 rows × 24 cells, darker for more runs starting in that hour; hour labels every 3 hours. */
export function Grid({ v, width, cell, gap = 2, dayW, size }: { v: Values; width: number; cell: number; gap?: number; dayW: number; size: number }) {
  const max = Math.max(1, ...v.grid.flat());
  return (
    <Column style={{ width, gap }}>
      {v.grid.map((row, d) => (
        <Row key={d} style={{ width, gap, alignItems: "center" }}>
          <Text style={{ width: dayW, fontFamily: MONO, fontSize: size, color: MUTED }}>{DAYS[d]}</Text>
          {row.map((n, h) => (
            <Column key={h} style={{ width: cell, height: cell, backgroundColor: heat(n, max), alignItems: "center", justifyContent: "center" }}>
              {n >= 3 ? <Text style={{ width: cell, fontFamily: MONO, fontWeight: 700, fontSize: Math.round(size * 0.85), color: n / max > 0.5 ? PAPER : INK, textAlign: "center" }}>{String(n)}</Text> : null}
            </Column>
          ))}
        </Row>
      ))}
      <Row style={{ width, gap }}>
        <Text style={{ width: dayW, fontSize: 1, color: PAPER }}> </Text>
        {Array.from({ length: 24 }, (_, h) => (
          <Text key={h} style={{ width: cell, fontFamily: MONO, fontSize: Math.round(size * 0.8), color: MUTED }}>{h % 3 === 0 ? String(h).padStart(2, "0") : ""}</Text>
        ))}
      </Row>
    </Column>
  );
}
