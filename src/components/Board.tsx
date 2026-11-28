"use client";

import NextLink from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AlertTriangle, ArrowLeft, Download01, FileCheck02, Image01, Mail01, XClose } from "@untitledui/icons";
import { analyse, schedules, toValues } from "../../templates/_shared/cron.ts";
import { fromGitHub, sample, type Repo } from "@/lib/load";
import { renderLocal } from "@/lib/render-local";
import { SAMPLE } from "@/lib/sample";
import { Logo } from "./Logo";

type Out = "map" | "digest" | "card";
const OUTS: Array<{ key: Out; label: string; icon: ReactNode; file: string }> = [
  { key: "map", label: "Schedule map", icon: <FileCheck02 size={16} />, file: "schedule-map.pdf" },
  { key: "digest", label: "Digest", icon: <Mail01 size={16} />, file: "schedule-digest.html" },
  { key: "card", label: "Card", icon: <Image01 size={16} />, file: "schedule-card.png" },
];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const HEAT = ["#f5f5f8", "#e9e3fb", "#cdbdf6", "#9c7ae8", "#6d3fd0", "#4c1d95"];
const today = () => new Date().toISOString().slice(0, 10);
/** The coming Monday (or today, if it's Monday), as YYYY-MM-DD. */
const nextMonday = () => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + ((8 - d.getUTCDay()) % 7));
  return d.toISOString().slice(0, 10);
};
const ZONES = typeof Intl.supportedValuesOf === "function" ? Intl.supportedValuesOf("timeZone") : ["UTC"];

export function Board() {
  const [repo, setRepo] = useState<Repo | null>(null);
  const [tz, setTz] = useState("UTC");
  const [week, setWeek] = useState(nextMonday());
  const [team, setTeam] = useState("");
  const [sheet, setSheet] = useState<Out | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start(get: () => Promise<Repo>, isSample = false) {
    setBusy(true);
    setError(null);
    try {
      const r = await get();
      if (!r.files.some((f) => /^\s*schedule\s*:/m.test(f.text))) throw new Error(`None of ${r.repo}'s ${r.files.length} workflows runs on a schedule.`);
      setRepo(r);
      setTz(isSample ? SAMPLE.tz : Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");
      setWeek(isSample ? SAMPLE.start : nextMonday());
      setTeam(isSample ? SAMPLE.team : "");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const rows = useMemo(() => (repo ? analyse(repo.files.flatMap((f) => schedules(f.name, f.text)), Date.parse(`${week}T00:00:00Z`)) : []), [repo, week]);
  const values = useMemo(() => (repo ? toValues(repo.repo, rows, { date: today(), start: Date.parse(`${week}T00:00:00Z`), tz, team, pushedAt: repo.pushedAt, isPublic: repo.isPublic }) : null), [repo, rows, tz, team, week]);

  if (!repo || !values) return <Start busy={busy} error={error} start={start} />;
  const max = Math.max(1, ...values.grid.flat());
  const shade = (n: number) => (n ? HEAT[Math.min(5, 1 + Math.floor(((n - 1) / Math.max(1, max - 1)) * 4))] : HEAT[0]);

  return (
    <div className="min-h-dvh flex flex-col bg-wash">
      <header className="h-14 shrink-0 bg-paper border-b border-line flex items-center gap-3 px-4 md:px-6">
        <NextLink href="/" className="flex items-center gap-2 font-bold text-[20px]" aria-label="Cronmap home">
          <Logo /> <span className="max-[420px]:hidden">Cronmap</span>
        </NextLink>
        <span className="hidden md:inline font-mono text-[12.5px] text-muted">{repo.repo}</span>
        <div className="flex-1" />
        <div className="flex gap-1.5">
          {OUTS.map((o) => (
            <button key={o.key} className={`btn !py-1.5 max-lg:!px-2.5 ${o.key === "map" ? "btn-ink" : "btn-line"}`} onClick={() => setSheet(o.key)} aria-label={o.label}>
              {o.icon} <span className="hidden lg:inline">{o.label}</span>
            </button>
          ))}
        </div>
        <button className="btn btn-line !py-1.5 max-sm:!px-2.5" onClick={() => setRepo(null)} aria-label="Another repo">
          <ArrowLeft size={16} /> <span className="hidden sm:inline">Another repo</span>
        </button>
      </header>

      <div className="flex-1 mx-auto w-full max-w-[1280px] px-4 md:px-6 py-6 space-y-4">
        <section className="bg-paper border border-line rounded-xl p-5 md:p-6">
          <div className="flex flex-wrap items-end gap-4 justify-between">
            <div>
              <p className="label">{`${values.workflows} scheduled workflows · ${values.weekRuns} runs this week · ${values.monthRuns} in 30 days`}</p>
              <h1 className="mt-1 text-[28px] md:text-[36px] font-bold leading-tight">{values.busiest ? `${values.busiest.count} workflows start at ${values.busiest.at}` : `${values.workflows} schedules, spread out`}</h1>
            </div>
            <div className="flex flex-wrap gap-2">
              <label className="flex flex-col">
                <span className="text-[12px] font-bold text-ink-2">Your time zone</span>
                <select className="input mt-1 !py-1.5 !text-[14px] !w-[220px]" value={tz} onChange={(e) => setTz(e.target.value)}>
                  {(ZONES.includes(tz) ? ZONES : [tz, ...ZONES]).map((z) => (
                    <option key={z}>{z}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col">
                <span className="text-[12px] font-bold text-ink-2">Week of</span>
                <input type="date" className="input mt-1 !py-1.5 !text-[14px]" value={week} onChange={(e) => e.target.value && setWeek(e.target.value)} />
              </label>
              <label className="flex flex-col">
                <span className="text-[12px] font-bold text-ink-2">Team</span>
                <input className="input mt-1 !py-1.5 !text-[14px] !w-[180px]" maxLength={40} value={team} onChange={(e) => setTeam(e.target.value)} placeholder="For the digest" />
              </label>
            </div>
          </div>
          <div className="mt-5 overflow-x-auto">
            <div className="min-w-[760px]">
              {values.grid.map((row, d) => (
                <div key={d} className="grid grid-cols-[44px_repeat(24,1fr)] gap-[3px] mb-[3px] items-center">
                  <span className="font-mono text-[12px] text-muted">{DAYS[d]}</span>
                  {row.map((n, h) => (
                    <span key={h} title={`${DAYS[d]} ${String(h).padStart(2, "0")}:00 · ${n} runs`} className={`h-7 rounded-[3px] grid place-items-center font-mono text-[11px] font-bold ${n / max > 0.5 ? "text-white" : "text-ink"}`} style={{ background: shade(n) }}>
                      {n >= 3 ? n : ""}
                    </span>
                  ))}
                </div>
              ))}
              <div className="grid grid-cols-[44px_repeat(24,1fr)] gap-[3px] font-mono text-[11px] text-muted">
                <span />
                {Array.from({ length: 24 }, (_, h) => (
                  <span key={h}>{h % 3 === 0 ? String(h).padStart(2, "0") : ""}</span>
                ))}
              </div>
            </div>
          </div>
          {values.idleRisk ? <p className="mt-3 text-[14px] text-warn flex gap-2"><AlertTriangle size={16} className="mt-0.5 shrink-0" />{`No push for ${values.idleDays} days: GitHub pauses schedules in public repos after 60 days without activity.`}</p> : null}
        </section>

        <section className="bg-paper border border-line rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-[14px]">
              <thead>
                <tr className="label text-left border-b border-line">
                  <th className="px-5 py-2.5 font-bold">Workflow</th>
                  <th className="px-3 py-2.5 font-bold">Cron</th>
                  <th className="px-3 py-2.5 font-bold">In words</th>
                  <th className="px-3 py-2.5 font-bold text-right">Runs / 30 d</th>
                  <th className="px-3 py-2.5 font-bold">First run</th>
                  <th className="px-5 py-2.5 font-bold">Notes</th>
                </tr>
              </thead>
              <tbody>
                {values.rows.map((r, i) => {
                  const warn = r.flags.filter((f) => f.level === "warn");
                  return (
                    <tr key={r.file + r.cron + i} className={`border-b border-line last:border-b-0 align-top ${warn.length ? "bg-warn-soft/60" : ""}`}>
                      <td className="px-5 py-2.5">
                        <p className="font-bold">{r.workflow}</p>
                        <p className="font-mono text-[11.5px] text-muted">{r.file}</p>
                      </td>
                      <td className="px-3 py-2.5 font-mono text-[13px] whitespace-nowrap">{r.cron}{r.timezone ? <span className="block text-muted">{r.timezone}</span> : null}</td>
                      <td className="px-3 py-2.5 text-ink-2">{r.describe}</td>
                      <td className="px-3 py-2.5 text-right font-mono">{r.perMonth}</td>
                      <td className="px-3 py-2.5 font-mono whitespace-nowrap">{r.next ?? "–"}</td>
                      <td className={`px-5 py-2.5 text-[13px] ${warn.length ? "text-warn" : "text-muted"}`}>{(warn.length ? warn : r.flags).map((f) => f.text).join(" ")}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {sheet ? <Sheet out={sheet} setOut={setSheet} values={values} onClose={() => setSheet(null)} /> : null}
    </div>
  );
}

/* ---------- start ---------- */

function Start({ busy, error, start }: { busy: boolean; error: string | null; start: (get: () => Promise<Repo>, isSample?: boolean) => void }) {
  const [input, setInput] = useState("");
  const [paste, setPaste] = useState("");
  return (
    <div className="min-h-dvh grid place-items-center p-4 md:p-8 bg-wash">
      <div className="w-full max-w-[620px] bg-paper border border-line rounded-2xl overflow-hidden shadow-[0_30px_60px_-34px_rgb(17_24_39/0.35)]">
        <div className="p-6 md:p-8 border-b border-line">
          <NextLink href="/" className="flex items-center gap-2 font-bold text-[20px]">
            <Logo /> Cronmap
          </NextLink>
          <h1 className="mt-6 text-[30px] md:text-[36px] font-bold leading-[1.08]">Which repo&apos;s schedules?</h1>
          <p className="mt-2 text-[15.5px] text-muted leading-relaxed">A public GitHub repo: Cronmap reads every file in .github/workflows. For a private one, paste a workflow file below.</p>
        </div>
        <div className="p-6 md:p-8 space-y-4">
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (input.trim()) start(() => fromGitHub(input));
            }}
          >
            <input className="input font-mono !text-[14px]" placeholder="owner/repo or https://github.com/owner/repo" value={input} onChange={(e) => setInput(e.target.value)} />
            <button className="btn btn-ink" disabled={!input.trim() || busy}>
              Map it
            </button>
          </form>
          <details>
            <summary className="cursor-pointer text-[14px] font-bold text-ink-2">Or paste a workflow file</summary>
            <textarea className="input mt-2 font-mono !text-[12.5px] h-32" placeholder={"on:\n  schedule:\n    - cron: '0 9 * * 1-5'"} value={paste} onChange={(e) => setPaste(e.target.value)} />
            <button className="btn btn-line mt-2" disabled={!paste.trim() || busy} onClick={() => start(async () => ({ repo: "pasted workflow", files: [{ name: "workflow.yml", text: paste }] }))}>
              Map the pasted file
            </button>
          </details>
          <button className="btn btn-line" disabled={busy} onClick={() => start(sample, true)}>
            Sample: github/docs (27 scheduled workflows)
          </button>
          {busy ? <p className="text-[13px] text-muted">Reading .github/workflows…</p> : null}
          {error ? (
            <p className="text-[13.5px] text-warn flex gap-2">
              <AlertTriangle size={16} className="shrink-0 mt-0.5" /> {error}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/* ---------- outputs ---------- */

function Sheet({ out, setOut, values, onClose }: { out: Out; setOut: (o: Out) => void; values: ReturnType<typeof toValues>; onClose: () => void }) {
  const [view, setView] = useState<{ url?: string; html?: string; issues?: string[] } | null>(null);
  const key = JSON.stringify(values);
  useEffect(() => {
    let alive = true;
    const timer = setTimeout(async () => {
      const res = await renderLocal({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ output: out, values }) });
      const type = res.headers.get("Content-Type") ?? "";
      const next = type.includes("json")
        ? await res.json().then((j) => (res.ok ? { html: j.html as string } : { issues: (j.diagnostics ?? [{ message: j.error }]).map((d: { message: string; path?: string }) => `${d.path ? `${d.path.replace(/^values\./, "")}: ` : ""}${d.message}`) }))
        : { url: URL.createObjectURL(await res.blob()) };
      if (!alive) return;
      setView((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return next;
      });
    }, 150);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [out, key]);

  function download() {
    if (!view || view.issues) return;
    const a = document.createElement("a");
    a.href = view.url ?? URL.createObjectURL(new Blob([view.html ?? ""], { type: "text/html" }));
    a.download = `${values.repo.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${OUTS.find((o) => o.key === out)!.file}`;
    a.click();
  }

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-ink/35" onClick={onClose}>
      <div className="w-full md:w-[min(1080px,94vw)] h-full bg-paper flex flex-col shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="h-14 shrink-0 border-b border-line flex items-center gap-1 sm:gap-2 px-3 sm:px-5">
          {OUTS.map((o) => (
            <button key={o.key} onClick={() => o.key !== out && (setOut(o.key), setView(null))} className={`px-3 py-1.5 rounded-lg text-[14px] font-bold ${out === o.key ? "bg-ink text-white" : "text-muted hover:text-ink"}`}>
              {o.label}
            </button>
          ))}
          <div className="flex-1" />
          <button className="btn btn-ink" onClick={download} disabled={!view || !!view.issues} aria-label="Download">
            <Download01 size={16} /> <span className="hidden sm:inline">Download</span>
          </button>
          <button className="text-muted hover:text-ink ml-1" onClick={onClose} aria-label="Close">
            <XClose size={20} />
          </button>
        </div>
        <div className="flex-1 min-h-0 bg-wash flex">
          {view?.issues ? (
            <div className="m-6 rounded-lg bg-warn-soft p-4 space-y-1 self-start">
              <p className="font-bold text-warn text-[14px]">The template refused these values</p>
              {view.issues.map((m) => (
                <p key={m} className="text-[13px]">
                  {m}
                </p>
              ))}
            </div>
          ) : view?.url && out === "map" ? (
            <iframe title="Schedule map" src={view.url} className="flex-1" />
          ) : view?.url ? (
            <div className="flex-1 grid place-items-center p-6 overflow-auto">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={view.url} alt="Schedule card" className="max-h-full max-w-full border border-line rounded-lg shadow-lg" />
            </div>
          ) : view?.html ? (
            <iframe title="Schedule digest" srcDoc={view.html} className="flex-1 bg-white" />
          ) : (
            <p className="m-auto text-[14px] text-muted">Rendering with Hyper Elements…</p>
          )}
        </div>
      </div>
    </div>
  );
}
