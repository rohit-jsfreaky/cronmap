// Reads a public repo's workflow files from GitHub (the contents API lists them; raw files don't count against the
// API's 60-an-hour limit), or the frozen sample.
export type Repo = { repo: string; files: Array<{ name: string; text: string }>; pushedAt?: string; isPublic?: boolean };

export function parseRepo(input: string) {
  const m = input.trim().replace(/\.git$/, "").match(/(?:github\.com\/)?([\w.-]+)\/([\w.-]+)\/?$/);
  if (!m) throw new Error("Type a repo as owner/name, or paste its GitHub link.");
  return `${m[1]}/${m[2]}`;
}

export async function fromGitHub(input: string): Promise<Repo> {
  const repo = parseRepo(input);
  const api = async (path: string) => {
    const r = await fetch(`https://api.github.com/repos/${repo}${path}`, { headers: { Accept: "application/vnd.github+json" } });
    if (r.status === 404) throw new Error(path ? `${repo} has no .github/workflows folder.` : `GitHub can't find ${repo}. Is it public?`);
    if (r.status === 403 || r.status === 429) throw new Error("GitHub's limit for anonymous requests (60 an hour) is used up. Try again later, or paste the workflow files below.");
    if (!r.ok) throw new Error(`GitHub answered ${r.status}.`);
    return r.json();
  };
  const meta = await api("");
  const list = (await api("/contents/.github/workflows")) as Array<{ name: string; download_url: string }>;
  const files = await Promise.all(list.filter((f) => /\.ya?ml$/.test(f.name)).map(async (f) => ({ name: f.name, text: await (await fetch(f.download_url)).text() })));
  return { repo, files, pushedAt: meta.pushed_at, isPublic: !meta.private };
}

export const sample = async (): Promise<Repo> => (await fetch("/samples/github-docs.json")).json();
