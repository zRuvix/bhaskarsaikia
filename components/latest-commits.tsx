import type { CSSProperties, ReactNode } from "react";
import { Lock } from "kubai-icons-react";
import { siteConfig } from "../config";
import { TimeAgo } from "./time-ago";

type Commit = { sha: string; url: string | null; private: boolean; repo: string; type: string | null; message: string; date: string };

const conventional = /^(\w+)(?:\([^)]*\))?!?:\s*(.+)$/;

// Server-only. With a token, private repos you own are included too.
const token = process.env.GITHUB_TOKEN;
const headers: HeadersInit = { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };
if (token) headers.Authorization = `Bearer ${token}`;

async function github<T>(path: string): Promise<T> {
  const response = await fetch(`https://api.github.com${path}`, {
    headers,
    next: { revalidate: 900 },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`GitHub ${path} unavailable`);
  return response.json() as Promise<T>;
}

type RepoCommit = {
  sha: string;
  html_url: string;
  author: { login: string } | null;
  commit: { message: string; author: { date: string } };
};

/** The newest commit you authored in each of your most recently pushed repos. */
async function getCommits(): Promise<Commit[]> {
  const { username, commitCount } = siteConfig.github;
  const user = encodeURIComponent(username);
  const withPrivate = Boolean(token) && siteConfig.github.showPrivateCommits;
  const repos = await github<{ name: string; full_name: string; owner: { login: string }; fork: boolean; private: boolean; archived: boolean }[]>(
    withPrivate
      ? `/user/repos?sort=pushed&per_page=${commitCount * 3}&affiliation=owner&visibility=all`
      : `/users/${user}/repos?sort=pushed&per_page=${commitCount * 3}&type=owner`,
  );
  const candidates = repos
    .filter(repo => repo.owner.login.toLowerCase() === username.toLowerCase())
    .filter(repo => !repo.fork && !repo.archived && (withPrivate || !repo.private))
    .slice(0, commitCount + 2);
  const latest = await Promise.allSettled(candidates.map(async repo => {
    // GitHub's `author=` filter misses commits linked by noreply email, so
    // read the recent history and match the linked account ourselves.
    const recent = await github<RepoCommit[]>(`/repos/${repo.full_name.split("/").map(encodeURIComponent).join("/")}/commits?per_page=20`);
    const item = recent.find(entry => entry.author?.login.toLowerCase() === username.toLowerCase());
    if (!item?.html_url.startsWith("https://github.com/")) return null;
    const subject = item.commit.message.split("\n")[0].trim();
    const match = subject.match(conventional);
    return {
      sha: item.sha.slice(0, 7),
      // Visitors can't open a private repo, so its commits don't link anywhere.
      url: repo.private ? null : item.html_url,
      private: repo.private,
      repo: repo.name,
      type: match ? match[1].toLowerCase() : null,
      message: match ? match[2] : subject,
      date: item.commit.author.date,
    } satisfies Commit;
  }));
  return latest
    .flatMap(result => result.status === "fulfilled" && result.value ? [result.value] : [])
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
    .slice(0, commitCount);
}

export async function LatestCommits() {
  const commits = await getCommits().catch(() => []);
  if (!commits.length) return null;
  return (
    <section aria-labelledby="latest-commits">
      <div className="sectionHeading">
        <h2 id="latest-commits" data-reveal="ink">{siteConfig.github.commitsHeading}</h2>
      </div>
      <ol className="commitLog" data-reveal="rail">
        {commits.map((commit, index) => (
          <li key={commit.sha} data-reveal="commit" style={{ "--i": index } as CSSProperties}>
            <CommitRow url={commit.url}>
              <span className="commitNode" aria-hidden="true" />
              <span className="commitBody">
                <span className="commitMessage">
                  {commit.type && <span className="commitType">{commit.type}</span>}
                  {commit.message}
                </span>
                <span className="commitMeta">
                  <span className="commitRepo">
                    {commit.private && <Lock {...siteConfig.icons} size={12} trigger="none" aria-hidden="true" />}
                    {commit.repo}
                    {commit.private && <span className="visitorLabel"> (private)</span>}
                  </span>
                  <code>{commit.sha}</code>
                  <TimeAgo date={commit.date} />
                </span>
              </span>
            </CommitRow>
          </li>
        ))}
      </ol>
    </section>
  );
}

function CommitRow({ url, children }: { url: string | null; children: ReactNode }) {
  return url ? <a className="commitRow" href={url} target="_blank" rel="noreferrer">{children}</a> : <div className="commitRow">{children}</div>;
}
