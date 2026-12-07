import { siteConfig } from "../config";
import { ActivityChart, type ActivityDay } from "./activity-chart";

async function getActivity(): Promise<ActivityDay[]> {
  const username = encodeURIComponent(siteConfig.github.username);
  const response = await fetch(`https://github-contributions-api.jogruber.de/v4/${username}?y=last`, {
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("GitHub activity unavailable");

  const { contributions } = await response.json() as {
    contributions: { date: string; count: number }[];
  };
  const days = contributions.sort((a, b) => a.date.localeCompare(b.date));
  return days.map(({ date, count }) => {
    if (!Number.isInteger(count) || count < 0 || !Number.isFinite(Date.parse(date))) {
      throw new Error("Invalid contribution data");
    }
    return { date, count };
  });
}

export async function GithubActivity() {
  const days = await getActivity().catch(() => []);
  const { username, heading } = siteConfig.github;
  return (
    <section aria-labelledby="github-activity">
      <div className="sectionHeading">
        <h2 id="github-activity" data-reveal="ink">{heading}</h2>
        <a className="githubProfile" data-reveal="rise" href={`https://github.com/${username}`} target="_blank" rel="noreferrer">@{username}</a>
      </div>
      {days.length ? <ActivityChart days={days} /> : <p data-reveal="rise">GitHub activity is currently unavailable.</p>}
    </section>
  );
}
