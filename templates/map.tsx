/**
 * The map: an A4 landscape PDF of a repo's scheduled GitHub Actions for one week, in the reader's time zone. The week
 * as a heat grid, the busiest minute, then every schedule in words with its runs a month and what GitHub's docs warn
 * about. Rows go onto further pages by count, because a Document page doesn't flow by itself.
 */
import { Fragment } from "react";
import { Column, Document, PageBreak, PageFooter, Row, Text } from "@hyper-elements/react";
import { template } from "@hyper-elements/react/template";
import { FONT_FILES, Grid, INK, INK2, LINE, MONO, MUTED, PAPER, SANS, VIOLET, WARN, WARN_SOFT, WASH, example, fields, longDate, type RowV, type Values } from "./_shared/doc.tsx";

const W = 1123 - 2 * 48; // A4 landscape at 96 dpi, 48 px margins
const label = { fontFamily: SANS, fontWeight: 700, fontSize: 7.5, letterSpacing: 0.9, textTransform: "uppercase", color: MUTED } as const;
const COLS = [300, 170, 210, 70, 70] as const;

function Line({ r, i }: { r: RowV; i: number }) {
  const warn = r.flags.filter((f) => f.level === "warn");
  return (
    <Row style={{ width: W, padding: [4, 6], gap: 0, backgroundColor: i % 2 ? WASH : PAPER, alignItems: "start" }}>
      <Column style={{ width: COLS[0], gap: 0 }}>
        <Text style={{ fontWeight: 700, fontSize: 9.5 }}>{r.workflow}</Text>
        <Text style={{ fontFamily: MONO, fontSize: 7, color: MUTED }}>{r.file}</Text>
      </Column>
      <Column style={{ width: COLS[1] }}>
        <Text style={{ fontFamily: MONO, fontSize: 8.5 }}>{`${r.cron ?? ""}${r.timezone ? ` ${r.timezone}` : ""}`}</Text>
      </Column>
      <Column style={{ width: COLS[2] }}>
        <Text style={{ fontSize: 9, color: INK2 }}>{r.describe}</Text>
      </Column>
      <Column style={{ width: COLS[3] }}>
        <Text style={{ fontFamily: MONO, fontSize: 8.5, textAlign: "right" }}>{String(r.perMonth)}</Text>
      </Column>
      <Column style={{ width: COLS[4] }}>
        <Text style={{ fontFamily: MONO, fontSize: 8.5, textAlign: "right" }}>{r.next ?? "–"}</Text>
      </Column>
      <Column style={{ width: W - 12 - COLS.reduce((a, b) => a + b, 0), padding: [0, 0, 0, 12] }}>
        <Text style={{ fontSize: 8, color: warn.length ? WARN : MUTED }}>{(warn.length ? warn : r.flags).map((f) => f.text).join(" ") || "–"}</Text>
      </Column>
    </Row>
  );
}

export default template({
  id: "cronmap.Map",
  version: "1.0.0",
  label: "Schedule map (PDF)",
  guidance: "Pin it up, or attach it to the on-call handover: when every scheduled workflow runs, in your time zone.",
  root: "Document",
  formats: { a4: { size: "A4", orientation: "landscape" } },
  fields,
  example,
  render(input) {
    const v = input as unknown as Values;
    const first = v.rows.slice(0, 12);
    const rest: RowV[][] = [];
    for (let i = 12; i < v.rows.length; i += 26) rest.push(v.rows.slice(i, i + 26));
    const head = (
      <Row style={{ width: W, padding: [0, 6, 4], border: { bottom: `1px solid ${INK}` } }}>
        {["Workflow", "Cron", "In words", "Runs / 30 d", "First run", "Notes"].map((h, i) => (
          <Column key={h} style={{ width: i < 5 ? COLS[i] : W - 12 - COLS.reduce((a, b) => a + b, 0), padding: i === 5 ? [0, 0, 0, 12] : 0 }}>
            <Text style={{ ...label, textAlign: i === 3 || i === 4 ? "right" : "left" }}>{h}</Text>
          </Column>
        ))}
      </Row>
    );
    const stats: Array<[string, string]> = [
      [String(v.workflows), "scheduled workflows"],
      [String(v.weekRuns), "runs this week"],
      [String(v.monthRuns), "runs in 30 days"],
      [String(v.onTheHour), "start on the hour"],
    ];
    return (
      <Document size="A4" orientation="landscape" margin={48} title={`Scheduled workflows: ${v.repo}`} lang="en" fonts={FONT_FILES} style={{ fontFamily: SANS, fontSize: 10, color: INK, gap: 12 }}>
        <Row style={{ width: W, alignItems: "end", padding: [0, 0, 6], border: { bottom: `1.5px solid ${INK}` } }}>
          <Column>
            <Text style={{ ...label, color: VIOLET }}>Cronmap · scheduled GitHub Actions</Text>
          </Column>
          <Column style={{ width: 400 }}>
            <Text style={{ ...label, textAlign: "right" }}>{`${v.team ? `${v.team} · ` : ""}week of ${longDate(v.weekOf)} · times in ${v.tz}`}</Text>
          </Column>
        </Row>
        <Row style={{ width: W, gap: 24, alignItems: "start" }}>
          <Column style={{ width: 300, gap: 8 }}>
            <Text style={{ fontWeight: 700, fontSize: 26, lineHeight: 1.1 }}>{v.repo}</Text>
            <Row style={{ width: 300, gap: 8 }}>
              {stats.slice(0, 2).map(([n, l]) => (
                <Column key={l} style={{ width: 146, padding: [6, 8], backgroundColor: WASH }}>
                  <Text style={{ fontFamily: MONO, fontWeight: 700, fontSize: 16 }}>{n}</Text>
                  <Text style={label}>{l}</Text>
                </Column>
              ))}
            </Row>
            <Row style={{ width: 300, gap: 8 }}>
              {stats.slice(2).map(([n, l]) => (
                <Column key={l} style={{ width: 146, padding: [6, 8], backgroundColor: l.includes("hour") && v.onTheHour ? WARN_SOFT : WASH }}>
                  <Text style={{ fontFamily: MONO, fontWeight: 700, fontSize: 16, color: l.includes("hour") && v.onTheHour ? WARN : INK }}>{n}</Text>
                  <Text style={label}>{l}</Text>
                </Column>
              ))}
            </Row>
            {v.busiest ? <Text style={{ fontSize: 9.5, color: INK2, lineHeight: 1.4 }}>{`Busiest minute: ${v.busiest.at}, when ${v.busiest.count} workflows start together.`}</Text> : null}
            {v.idleRisk ? <Text style={{ fontSize: 9.5, color: WARN, lineHeight: 1.4 }}>{`No push for ${v.idleDays} days: GitHub pauses schedules in public repos after 60 days without activity.`}</Text> : null}
          </Column>
          <Grid v={v} width={W - 300 - 24} cell={Math.floor((W - 300 - 24 - 34 - 23 * 2) / 24)} dayW={34} size={9} />
        </Row>
        {head}
        <Column style={{ width: W, gap: 0 }}>
          {first.map((r, i) => (
            <Line key={r.file + r.cron + i} r={r} i={i} />
          ))}
        </Column>
        {rest.map((page, p) => (
          <Fragment key={p}>
            <PageBreak />
            {head}
            <Column style={{ width: W, gap: 0 }}>
              {page.map((r, i) => (
                <Line key={r.file + r.cron + i} r={r} i={i} />
              ))}
            </Column>
          </Fragment>
        ))}
        <PageFooter style={{ padding: [6, 0, 0], border: { top: `0.75px solid ${LINE}` } }}>
          <Text style={{ fontSize: 7.5, color: MUTED }}>{`Cronmap · ${v.repo} · read from .github/workflows on ${longDate(v.date)} · GitHub runs schedules in UTC unless a timezone is set, and can delay them at busy times (docs.github.com)`}</Text>
        </PageFooter>
      </Document>
    );
  },
});
