/**
 * The digest: an email to the team about the repo's schedules. What runs when in their time zone, the busiest
 * minute, and the schedules GitHub's docs warn about, with the fix in one line each.
 */
import { Column, Email, Heading, Row, Section, Text } from "@hyper-elements/react";
import { lint } from "@hyper-elements/lint";
import { template } from "@hyper-elements/react/template";
import { FONT_URLS, INK, INK2, LINE, MONO, MUTED, VIOLET, WARN, WARN_SOFT, WASH, example, fields, longDate, theme, warned, type Values } from "./_shared/doc.tsx";

const label = { fontWeight: 700, fontSize: 12, letterSpacing: 1, textTransform: "uppercase", color: MUTED } as const;

export default template({
  id: "cronmap.Digest",
  version: "1.0.0",
  label: "Schedule digest (email)",
  guidance: "Send it to the team with the map attached: when the jobs run in your time zone, and what to fix.",
  root: "Email",
  fields,
  rules: { plugins: { lint: lint() }, require: { lint: ["lang", "contrast", "link-text"] }, root: { previewText: true } },
  example,
  render(input) {
    const v = input as unknown as Values;
    const w = warned(v);
    return (
      <Email theme={theme} lang="en" width={600} fonts={FONT_URLS} title={`Scheduled workflows in ${v.repo}`} previewText={`${v.workflows} scheduled workflows, ${v.weekRuns} runs this week${v.busiest ? `; ${v.busiest.count} start at ${v.busiest.at}` : ""}.`} style={{ gap: 0 }}>
        <Section style={{ padding: [28, 24, 12] }}>
          <Text style={{ ...label, color: VIOLET }}>Cronmap</Text>
        </Section>
        <Column style={{ apply: ["card"] }}>
          <Heading level={1}>{`What runs on a schedule in ${v.repo}`}</Heading>
          <Text>{`${v.workflows} workflows run on a schedule: ${v.weekRuns} runs in the week of ${longDate(v.weekOf)}, about ${v.monthRuns} in 30 days. Times below are in ${v.tz}.`}</Text>
          {v.busiest ? (
            <Column style={{ gap: 2, padding: [12, 14], backgroundColor: WASH, border: { left: `4px solid ${VIOLET}` } }}>
              <Text style={{ fontWeight: 700 }}>{`${v.busiest.count} workflows start at ${v.busiest.at}`}</Text>
              <Text style={{ fontSize: 15, color: INK2 }}>Spreading them over a few minutes keeps them from queueing behind each other.</Text>
            </Column>
          ) : null}
          {w.length ? (
            <Column style={{ gap: 8 }}>
              <Text style={{ ...label, color: WARN }}>{`${w.length} to fix`}</Text>
              {w.map((r) => (
                <Column key={r.file + r.cron} style={{ gap: 2, padding: [10, 12], backgroundColor: WARN_SOFT }}>
                  <Text style={{ fontWeight: 700, color: INK }}>{r.workflow}</Text>
                  <Text style={{ fontFamily: MONO, fontSize: 13, color: INK2 }}>{`${r.cron} · ${r.file}`}</Text>
                  <Text style={{ fontSize: 15, color: INK2 }}>{r.flags.filter((f) => f.level === "warn").map((f) => f.text).join(" ")}</Text>
                </Column>
              ))}
            </Column>
          ) : (
            <Text style={{ color: INK2 }}>Nothing GitHub&apos;s docs warn about: no schedule starts on the hour, none is faster than every 5 minutes.</Text>
          )}
          <Column style={{ gap: 0 }}>
            <Text style={label}>The first run of each, this week</Text>
            {v.rows.slice(0, 12).map((r) => (
              <Row key={r.file + r.cron} style={{ gap: 12, padding: [6, 0], border: { top: `1px solid ${LINE}` } }}>
                <Column style={{ width: 100 }}>
                  <Text style={{ fontFamily: MONO, fontSize: 14, color: INK }}>{r.next ?? "–"}</Text>
                </Column>
                <Column>
                  <Text style={{ fontSize: 15, color: INK2 }}>{r.workflow}</Text>
                </Column>
              </Row>
            ))}
            {v.rows.length > 12 ? <Text style={{ fontSize: 14, color: MUTED }}>{`…and ${v.rows.length - 12} more on the attached map.`}</Text> : null}
          </Column>
        </Column>
        <Section style={{ padding: [16, 24, 28] }}>
          <Text style={{ fontSize: 13, color: MUTED }}>{`Read from .github/workflows on ${longDate(v.date)}. GitHub runs schedules in UTC unless a timezone is set.`}</Text>
        </Section>
      </Email>
    );
  },
});
