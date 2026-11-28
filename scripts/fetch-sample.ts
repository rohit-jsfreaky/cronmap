// Freezes the sample: every workflow with a schedule in github/docs (MIT-licensed code), plus the repo's last push,
// into public/samples/github-docs.json. Run once: node --experimental-strip-types scripts/fetch-sample.ts
import { writeFileSync } from "node:fs";

const api = (p: string) => fetch(`https://api.github.com/repos/github/docs${p}`, { headers: { Accept: "application/vnd.github+json" } }).then((r) => r.json());
const repo = await api("");
const list = (await api("/contents/.github/workflows")) as Array<{ name: string; download_url: string }>;
const files: Array<{ name: string; text: string }> = [];
for (const f of list.filter((f) => /\.ya?ml$/.test(f.name))) {
  const text = await (await fetch(f.download_url)).text();
  if (/^\s*schedule\s*:/m.test(text)) files.push({ name: f.name, text });
}
writeFileSync(new URL("../public/samples/github-docs.json", import.meta.url), JSON.stringify({ repo: "github/docs", fetched: "2026-11-28", pushedAt: repo.pushed_at, isPublic: !repo.private, defaultBranch: repo.default_branch, files }));
console.log(files.length, "workflows with a schedule; pushed", repo.pushed_at);
