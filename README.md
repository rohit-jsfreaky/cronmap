# Cronmap

**Every scheduled GitHub Action on one week, in your time zone.** Paste a repo. Cronmap reads every workflow's
`on.schedule` (and its optional `timezone`), shows when each really runs where you are, and flags what GitHub's own docs
warn about: schedules on the hour, pile-ups, faster than every 5 minutes, day-of-month and weekday both set, and public
repos close to the 60-day pause. Then it makes:

- a schedule map (PDF, A4 landscape): the week as a heat grid, the busiest minute, every schedule in words with its
  runs a month, first run and notes
- a digest (email) for the team: the busiest minute, what to fix, the first run of each
- a card (PNG, 1200 × 630) of the week's heat for the team channel or the README

Built with [Hyper Elements](https://github.com/hyper-elements/hyper-elements) for the Hyper Elements Template Challenge.

**Live:** https://cronmap.rohitkashyapmrt.workers.dev

![Cronmap showing github/docs: 26 workflows start at Monday 08:20 Pacific](media/board.png)

## Why this exists

Scheduled workflows live one per YAML file, in UTC, so nobody sees them together. GitHub's docs explain the cost:
"The schedule event can be delayed during periods of high loads of GitHub Actions workflow runs. High load times
include the start of every hour. If the load is sufficiently high enough, some queued jobs may be dropped." People
feel it: "the scheduled Action runs have been delayed by 3-4 hours for every run"
([r/github](https://www.reddit.com/r/github/comments/1wi2a47/)); "a 15mn scheduled workflow would run only every 30 to
120 minutes" ([r/github](https://www.reddit.com/r/github/comments/1uqm68c/)); "github scheduled workflows are notoriously
flaky" ([r/devops](https://www.reddit.com/r/devops/comments/1w9v80s/)).

**A real example.** [github/docs](https://github.com/github/docs) has 27 scheduled workflows (read 28 November 2026).
The team avoids the top of the hour, everything runs at :20, but 26 of the 27 start at 16:20 UTC on Mondays. Their own
comments say "16:20 UTC / 9:20 PDT / 8:20 PST", because a UTC schedule moves when the clocks change. Seen from
California for the week of 30 November 2026: 88 runs, 396 in 30 days, and 26 workflows starting at Monday 08:20.

| Schedule map | Digest | Card |
|---|---|---|
| ![Map](media/map.png) | ![Digest](media/digest.png) | ![Card](media/card.png) |

The landing page (7 sections with an FAQ): [media/landing.png](media/landing.png). On a phone:
[media/mobile.png](media/mobile.png) and [media/mobile-board.png](media/mobile-board.png). The sample map:
[public/landing/schedule-map.pdf](public/landing/schedule-map.pdf).

## How it works

| Step | What happens |
|---|---|
| **Read** | GitHub's contents API lists `.github/workflows` (2 API calls per repo); the files come from raw.githubusercontent.com, which doesn't count against the 60-an-hour anonymous limit. Private repo: paste a workflow file. |
| **Parse** | `templates/_shared/cron.ts` reads `on.schedule[].cron` and `timezone` with the `yaml` package (YAML 1.1 reads a bare `on:` as `true`, which is handled), then POSIX cron: lists, ranges, steps, month and day names, 7 as Sunday. |
| **Run** | Every firing in the week, and in 30 days, in the schedule's own zone (UTC unless set). The zone's wall clock is read once per UTC hour, so half-hour zones like Asia/Kolkata work, and a month costs about 720 lookups. When day of month and weekday are both set, either one triggers (POSIX). |
| **Show** | In your chosen time zone: a 7 × 24 heat grid, the busiest minute, each schedule in words, runs a month, the first run, and the flags. |

## How Hyper Elements is used

The three outputs are **Hyper Elements templates** in `templates/`. The app renders them in the browser
(`src/lib/render-route.ts`, so the site runs on Cloudflare as static files), and the CLI renders the same files.

- **Typed fields with rules:** the week grid is exactly 7 lists of exactly 24 counts, each flag's level is a
  `prop.choice`, up to 40 schedules. Values outside the rules stop the render with the field and the reason.
- **The heat grid is Hyper Elements `Row`s and `Column`s** with a violet scale and counts in the busy cells; one
  component draws it in the PDF and the PNG.
- **`<Document>` + `renderPdf()`** for the A4 landscape map (`orientation="landscape"`, matched by the template's
  format) in Titillium Web and Space Mono; schedules past the first page continue on planned pages.
- **`<Email>`** for the digest, with lint (`lang`, `contrast`, `link-text`), the email client checks and preview text
  required.
- **`<Canvas>` + `renderImage()`** for the 1200 × 630 card, with `image/overflow`, `image/glyph` and `image/fit`
  required.
- **Values files + CLI:** `npm run sheets` turns `docs/sample.json` into values files with `hyper-elements design
  new`, then renders all three with `hyper-elements render`.

## Run it

Needs Node 22.6+.

```bash
npm install
npm run dev            # http://localhost:3000 (landing) and /map (the dashboard)
```

```bash
npm test               # cron parsing, UTC/named/half-hour zones, POSIX OR rule, YAML, flags, the github/docs sample (6 tests)
npm run check          # check the three templates with their example
npm run sheets         # docs/sample.json → renders/docs/ (map PDF, digest, card PNG)
npm run sample         # rebuild docs/sample.json from public/samples/github-docs.json
npm run preview:email  # the email as each email client draws it
npm run build && npx wrangler dev   # the static site, served the way Cloudflare does
```

## Sample data

`public/samples/github-docs.json` holds the 27 workflow files with a schedule from
[github/docs](https://github.com/github/docs/tree/main/.github/workflows) (code under the MIT license), and the repo's
last push, read on 28 November 2026 by `scripts/fetch-sample.ts`. The team name "Docs engineering" is made up for the
digest. Cronmap is not affiliated with GitHub.

## License

MIT for the code. Fonts: Titillium Web and Space Mono, SIL Open Font License 1.1.
