import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { AlertTriangle, ArrowRight, ArrowUpRight, Clock, FileCheck02, Globe01, Image01, LayersThree01, Mail01 } from "@untitledui/icons";
import { Logo } from "@/components/Logo";

const WRAP = "mx-auto max-w-[1200px] px-6";

export default function Home() {
  return (
    <div className="bg-paper text-ink">
      <Nav />
      <Hero />
      <Why />
      <Example />
      <Checks />
      <How />
      <Outputs />
      <Faq />
      <Close />
    </div>
  );
}

function Nav() {
  return (
    <header className="sticky top-0 z-30 bg-paper/95 backdrop-blur border-b border-line">
      <div className={`${WRAP} h-16 flex items-center gap-4 md:gap-8`}>
        <Link href="/" className="flex items-center gap-2 font-bold text-[21px]">
          <Logo /> Cronmap
        </Link>
        <nav className="hidden md:flex gap-6 text-[15px] text-muted">
          <a href="#why" className="hover:text-ink">Why</a>
          <a href="#example" className="hover:text-ink">Example</a>
          <a href="#checks" className="hover:text-ink">What it checks</a>
          <a href="#outputs" className="hover:text-ink">What you get</a>
          <a href="#faq" className="hover:text-ink">FAQ</a>
        </nav>
        <div className="flex-1" />
        <Link href="/map" className="btn btn-ink">
          <span className="hidden sm:inline">Map a repo</span>
          <span className="sm:hidden">Start</span> <ArrowRight size={16} />
        </Link>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="border-b border-line">
      <div className={`${WRAP} pt-16 md:pt-24 grid lg:grid-cols-[1.1fr_1fr] gap-12 items-center`}>
        <div>
          <p className="label">For teams that run jobs on GitHub Actions</p>
          <h1 className="mt-5 text-[46px] md:text-[74px] font-bold leading-[1.0] tracking-[-0.02em]">Every scheduled Action on one week, in your time zone.</h1>
          <p className="mt-6 text-[19px] leading-relaxed text-ink-2 max-w-[560px]">
            Paste a repo. Cronmap reads every workflow&apos;s <code className="font-mono text-[16px] bg-wash px-1.5 py-0.5 rounded">on.schedule</code>, shows when each really runs where you are, and flags what GitHub&apos;s own docs warn about. Then it makes the schedule map, the team digest and a card.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/map" className="btn btn-ink !px-5 !py-3 !text-[16px]">
              Map a repo <ArrowRight size={17} />
            </Link>
            <a href="/landing/schedule-map.pdf" className="btn btn-line !px-5 !py-3 !text-[16px]">
              Sample map (PDF)
            </a>
          </div>
        </div>
        <figure className="rounded-xl bg-ink text-white/80 p-5 font-mono text-[13px] leading-[1.8] shadow-[0_30px_70px_-30px_rgb(17_24_39/0.6)] overflow-x-auto">
          <p className="text-white/40"># github/docs · .github/workflows</p>
          <p>stale.yml            <span className="text-[#cdbdf6]">20 16 * * 1</span></p>
          <p>link-check-*.yml     <span className="text-[#cdbdf6]">20 16 * * 1</span></p>
          <p>sync-openapi.yml     <span className="text-[#cdbdf6]">20 16 * * 1-5</span></p>
          <p>index-*-search.yml   <span className="text-[#cdbdf6]">20 16 * * 1-5</span></p>
          <p className="text-white/40">… 21 more</p>
          <p className="mt-2 text-[#fcd9a8]">→ 26 workflows start at Mon 16:20 UTC</p>
          <p className="text-[#fcd9a8]">→ that&apos;s 08:20 in California, 09:20 after March</p>
        </figure>
      </div>
      <div className={`${WRAP} mt-14`}>
        <figure className="rounded-t-xl border border-b-0 border-rule bg-wash p-2.5 pb-0">
          <Image src="/landing/board.png" alt="Cronmap showing github/docs: 26 workflows start at Monday 08:20 Pacific, as a week heat grid" width={1440} height={900} priority className="w-full h-auto rounded-t-lg border border-b-0 border-line" />
        </figure>
      </div>
    </section>
  );
}

const QUOTES = [
  { q: "The scheduled Action runs have been delayed by 3-4 hours for every run.", who: "“Scheduled Action runs are all over the place, how to fix?”", href: "https://www.reddit.com/r/github/comments/1wi2a47/", when: "r/github" },
  { q: "A 15mn scheduled workflow would run only every 30 to 120 minutes instead because of GitHub's scheduler limitations.", who: "“Actions scheduler getting worse”", href: "https://www.reddit.com/r/github/comments/1uqm68c/", when: "r/github" },
  { q: "Github scheduled workflows are notoriously flaky.", who: "“GitHub scheduled Actions not triggering at all”", href: "https://www.reddit.com/r/devops/comments/1w9v80s/", when: "r/devops" },
];

function Why() {
  return (
    <section id="why" className="border-b border-line bg-wash">
      <div className={`${WRAP} py-20 md:py-28`}>
        <Head n="01" eyebrow="Why" title="Schedules hide in YAML files, all in UTC.">
          Nobody sees them together. So jobs pile up on the same minute, land on the hour when GitHub is busiest, and drift an hour when the clocks change. GitHub&apos;s docs say why runs get late: &ldquo;High load times include the start of every hour. If the load is sufficiently high enough, some queued jobs may be dropped.&rdquo;
        </Head>
        <div className="mt-12 grid md:grid-cols-3 gap-4">
          {QUOTES.map((x) => (
            <blockquote key={x.href} className="bg-paper border border-line rounded-xl p-6 flex flex-col">
              <p className="text-[18px] leading-snug font-semibold flex-1">&ldquo;{x.q}&rdquo;</p>
              <footer className="mt-5 text-[14px] text-muted">
                {x.who}{" "}
                <a className="underline underline-offset-2 hover:text-ink" href={x.href}>
                  {x.when}
                </a>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}

function Example() {
  return (
    <section id="example" className="border-b border-line">
      <div className={`${WRAP} py-20 md:py-28 grid lg:grid-cols-[1fr_1fr] gap-12 items-center`}>
        <Head n="02" eyebrow="A real repo" title="github/docs: 27 schedules, one Monday minute.">
          GitHub&apos;s docs team does the right thing and avoids the top of the hour: everything runs at :20. But 26 of the 27 scheduled workflows start at 16:20 UTC on Mondays, and their own comments say &ldquo;9:20 PDT / 8:20 PST&rdquo;, because a UTC schedule moves when the clocks change.
        </Head>
        <Image src="/landing/card.png" alt="Schedule card for github/docs: a week heat grid with 26 workflows at Monday 08:20" width={1200} height={630} className="w-full h-auto rounded-xl border border-line" />
      </div>
    </section>
  );
}

const CHECKS: Array<[ReactNode, string, string]> = [
  [<Clock key="c" size={20} />, "On the hour", "GitHub's busiest time, when scheduled runs are delayed and can be dropped. Cronmap counts every schedule at minute 0."],
  [<LayersThree01 key="l" size={20} />, "Pile-ups", "The minute when the most workflows start together, so you can spread them out."],
  [<Globe01 key="g" size={20} />, "UTC drift", "Schedules without a timezone run in UTC, so the local time moves when the clocks change. Pick your zone to see real times."],
  [<AlertTriangle key="a" size={20} />, "Cron traps", "Faster than every 5 minutes (GitHub's shortest interval), day-of-month and weekday both set (either one triggers), and invalid expressions."],
];

function Checks() {
  return (
    <section id="checks" className="border-b border-line bg-wash">
      <div className={`${WRAP} py-20 md:py-28`}>
        <Head n="03" eyebrow="What it checks" title="What GitHub's docs warn about, checked for you." />
        <div className="mt-12 grid sm:grid-cols-2 gap-4">
          {CHECKS.map(([icon, t, d]) => (
            <div key={t} className="bg-paper border border-line rounded-xl p-6 flex gap-4">
              <span className="grid place-items-center size-11 shrink-0 rounded-lg bg-violet-soft text-violet">{icon}</span>
              <div>
                <h3 className="font-bold text-[20px]">{t}</h3>
                <p className="mt-1.5 text-[15.5px] text-ink-2 leading-relaxed">{d}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-6 text-[14px] text-muted">Plus the 60-day rule: in a public repo, GitHub turns schedules off after 60 days without activity. Cronmap warns from day 45.</p>
      </div>
    </section>
  );
}

function How() {
  const steps = [
    ["Paste the repo", "owner/name or the link. Private repo? Paste a workflow file instead."],
    ["Pick your time zone", "Every run is shown on your clock, for the week you choose."],
    ["Read the week", "A heat grid, the busiest minute, and each schedule in words with runs a month."],
    ["Share it", "The PDF for the wiki, the digest for the team, the card for the channel."],
  ];
  return (
    <section id="how" className="border-b border-line">
      <div className={`${WRAP} py-20 md:py-28`}>
        <Head n="04" eyebrow="How it works" title="A repo in. A week out." />
        <ol className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {steps.map(([t, d], i) => (
            <li key={t} className="border border-line rounded-xl p-6">
              <span className="font-mono text-[14px] text-violet font-bold">{`0${i + 1}`}</span>
              <h3 className="mt-2 font-bold text-[20px]">{t}</h3>
              <p className="mt-2 text-[15.5px] text-ink-2 leading-relaxed">{d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Outputs() {
  return (
    <section id="outputs" className="border-b border-line bg-wash">
      <div className={`${WRAP} py-20 md:py-28`}>
        <Head n="05" eyebrow="What you get" title="The map, the digest, the card.">
          Three Hyper Elements templates, rendered in your browser or from the command line.
        </Head>
        <div className="mt-12 space-y-4">
          <Tile icon={<FileCheck02 size={17} />} name="The schedule map" note="A4 landscape PDF · the week grid and every schedule in words">
            <Image src="/landing/map.png" alt="Schedule map PDF for github/docs" width={1754} height={1241} className="w-full h-auto rounded-lg border border-line" />
          </Tile>
          <div className="grid md:grid-cols-2 gap-4">
            <Tile icon={<Mail01 size={17} />} name="The digest" note="To the team: the busiest minute, what to fix, first runs">
              <div className="h-[330px] overflow-hidden rounded-lg border border-line bg-wash">
                <Image src="/landing/digest.png" alt="Email: what runs on a schedule in github/docs" width={760} height={1000} className="w-full h-auto" />
              </div>
            </Tile>
            <Tile icon={<Image01 size={17} />} name="The card" note="1200 × 630 PNG · the week's heat">
              <Image src="/landing/card.png" alt="Schedule card for github/docs" width={1200} height={630} className="w-full h-auto rounded-lg border border-line" />
            </Tile>
          </div>
        </div>
      </div>
    </section>
  );
}

function Tile({ icon, name, note, children }: { icon: ReactNode; name: string; note: string; children: ReactNode }) {
  return (
    <div className="min-w-0 bg-paper border border-line rounded-2xl p-5 md:p-6 flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <span className="grid place-items-center size-10 rounded-lg bg-ink text-white">{icon}</span>
        <div>
          <p className="font-bold text-[18px] leading-tight">{name}</p>
          <p className="text-[13px] text-muted">{note}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

const FAQ = [
  ["Does it run my workflows?", "No. It only reads the YAML. Nothing is triggered and no token is needed for public repos."],
  ["Private repos?", "Paste a workflow file. Cronmap never asks for a token, and nothing leaves your browser."],
  ["Does it know about the timezone option?", "Yes. GitHub schedules can set an IANA timezone next to the cron; Cronmap uses it, and shows UTC otherwise."],
  ["Why flag schedules on the hour?", "GitHub's docs: the schedule event can be delayed at high load, high load includes the start of every hour, and at very high load queued jobs may be dropped."],
  ["How are runs a month counted?", "Every firing in the 30 days from the week you pick, in the schedule's own time zone."],
  ["What about GitHub's limit of 60 requests an hour?", "Cronmap makes 2 API calls per repo; the files themselves come from raw.githubusercontent.com, which doesn't count."],
] as const;

function Faq() {
  return (
    <section id="faq" className="border-b border-line">
      <div className={`${WRAP} py-20 md:py-28 grid md:grid-cols-[360px_1fr] gap-12`}>
        <div className="md:sticky md:top-28 self-start">
          <Head n="06" eyebrow="FAQ" title="Before you push." />
        </div>
        <div className="border-t-2 border-ink">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-bold text-[18px]">
                {q}
                <span className="grid place-items-center size-8 shrink-0 rounded-lg bg-ink text-white text-[18px] transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="pb-6 pr-12 text-[16px] text-ink-2 leading-relaxed">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Close() {
  return (
    <>
      <section className="bg-ink text-white">
        <div className={`${WRAP} py-16 md:py-20 grid md:grid-cols-[1fr_auto] gap-8 items-end`}>
          <div>
            <p className="label !text-white/60">07 · Map it</p>
            <h2 className="mt-3 text-[40px] md:text-[64px] font-bold leading-[1.0] tracking-[-0.02em] max-w-[760px]">See the week your jobs actually have.</h2>
          </div>
          <Link href="/map" className="btn bg-white text-ink hover:bg-white/90 !px-6 !py-3.5 !text-[16px]">
            Map a repo <ArrowRight size={17} />
          </Link>
        </div>
      </section>
      <footer className={`${WRAP} py-10 flex flex-col md:flex-row gap-3 justify-between text-[13.5px] text-muted`}>
        <span className="flex items-center gap-2 font-bold text-[19px] text-ink">
          <Logo size={22} /> Cronmap
        </span>
        <p className="max-w-[720px] md:text-right">
          Built with{" "}
          <a className="underline underline-offset-2 hover:text-ink inline-flex items-center gap-0.5" href="https://github.com/hyper-elements/hyper-elements">
            Hyper Elements <ArrowUpRight size={12} />
          </a>
          . Sample: github/docs&apos; public workflow files (MIT). Not affiliated with GitHub.
        </p>
      </footer>
    </>
  );
}

function Head({ n, eyebrow, title, children }: { n: string; eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div className="max-w-[820px]">
      <p className="label">
        <span className="text-violet">{n}</span> · {eyebrow}
      </p>
      <h2 className="mt-4 text-[38px] md:text-[56px] font-bold leading-[1.04] tracking-[-0.02em]">{title}</h2>
      {children ? <p className="mt-5 text-[18px] leading-relaxed text-ink-2">{children}</p> : null}
    </div>
  );
}
