import { PixelEarth } from "../components/pixel-earth";
import { RandomQuote } from "../components/random-quote";
import { GithubActivity } from "../components/github-activity";
import { Doodles } from "../components/doodles";
import { doodleArt } from "../components/doodle-art";
import { siteConfig } from "../config";
import { LatestCommits } from "../components/latest-commits";
import { ListeningStatus } from "../components/listening-status";
import { DiscordPresence } from "../components/discord-presence";
import { Preloader } from "../components/preloader";
import { Profile } from "../components/profile";
import { Projects } from "../components/projects";
import { VisitorCount } from "../components/visitor-count";
import { StylePicker } from "../components/style-picker";

export default function Home() {
  const art = doodleArt();
  const { credit } = siteConfig.doodles;
  return (
    <Preloader>
      <main>
        <StylePicker />
        <Doodles art={art} />
        <Profile />
        <ListeningStatus />
        <DiscordPresence />
        <Projects />
        <GithubActivity />
        <LatestCommits />
        <RandomQuote />
        <footer className="portfolioFooter">
          <VisitorCount />
          {art.length > 0 && credit.text && (
            <p className="doodleCredit">
              {credit.url ? <a href={credit.url} target="_blank" rel="noreferrer">{credit.text}</a> : credit.text}
            </p>
          )}
          <PixelEarth />
        </footer>
      </main>
    </Preloader>
  );
}
