/**
 * The card: a 1200 × 630 image of the week's schedule heat for the repo, for the team channel or the README.
 */
import { Canvas, Column, Row, Text } from "@hyper-elements/react";
import { template } from "@hyper-elements/react/template";
import { FONT_FILES, Grid, INK, INK2, MONO, MUTED, PAPER, SANS, VIOLET, WARN, example, fields, type Values } from "./_shared/doc.tsx";

const W = 1200;
const H = 630;
const PAD = 56;
const IN = W - 2 * PAD;

export default template({
  id: "cronmap.Card",
  version: "1.0.0",
  label: "Schedule card (image)",
  guidance: "The week's schedule heat for the team channel: darker hours run more workflows.",
  root: "Canvas",
  formats: { card: { width: W, height: H, scale: 1 } },
  fields,
  rules: { require: { core: ["image/overflow", "image/glyph", "image/fit"] } },
  example,
  render(input) {
    const v = input as unknown as Values;
    const cell = Math.floor((IN - 56 - 23 * 4) / 24);
    return (
      <Canvas width={W} height={H} fonts={FONT_FILES} style={{ backgroundColor: PAPER, fontFamily: SANS, color: INK, padding: [44, PAD, 0], gap: 18 }}>
        <Row style={{ width: IN, alignItems: "end" }}>
          <Column style={{ width: IN - 420, gap: 2 }}>
            <Text style={{ width: IN - 420, fontWeight: 700, fontSize: 18, letterSpacing: 2, color: VIOLET }}>CRONMAP · SCHEDULED ACTIONS</Text>
            <Text fit={{ sizes: [48, 42, 36, 30], maxLines: 1 }} style={{ width: IN - 420, fontWeight: 700 }}>
              {v.repo}
            </Text>
          </Column>
          <Column style={{ width: 420, gap: 2 }}>
            <Text style={{ width: 420, fontFamily: MONO, fontSize: 20, color: INK, textAlign: "right" }}>{`${v.workflows} workflows · ${v.weekRuns} runs/week`}</Text>
            <Text style={{ width: 420, fontSize: 18, color: MUTED, textAlign: "right" }}>{`times in ${v.tz}`}</Text>
          </Column>
        </Row>
        <Grid v={v} width={IN} cell={cell} gap={4} dayW={56} size={17} />
        <Text fit={{ sizes: [24, 21, 18], maxLines: 1 }} style={{ width: IN, color: v.onTheHour ? WARN : INK2 }}>
          {v.busiest ? `Busiest: ${v.busiest.count} workflows start at ${v.busiest.at}${v.onTheHour ? ` · ${v.onTheHour} start on the hour` : ""}` : v.onTheHour ? `${v.onTheHour} schedules start on the hour, GitHub's busiest time` : "No schedule starts on the hour."}
        </Text>
      </Canvas>
    );
  },
});
