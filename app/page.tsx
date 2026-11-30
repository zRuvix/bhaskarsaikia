import { PixelEarth } from "../components/pixel-earth";
import { RandomQuote } from "../components/random-quote";
import { GithubActivity } from "../components/github-activity";
import { ListeningStatus } from "../components/listening-status";
import { Preloader } from "../components/preloader";
import { Profile } from "../components/profile";
import { Projects } from "../components/projects";
import { VisitorCount } from "../components/visitor-count";

export default function Home() {
  return (
    <Preloader>
      <main>
        <Profile />
        <ListeningStatus />
        <Projects />
        <GithubActivity />
        <RandomQuote />
        <footer className="portfolioFooter">
          <VisitorCount />
          <PixelEarth />
        </footer>
      </main>
    </Preloader>
  );
}
