import { PixelEarth } from "../components/pixel-earth";
import { GithubActivity } from "../components/github-activity";
import { ListeningStatus } from "../components/listening-status";
import { Preloader } from "../components/preloader";
import { Profile } from "../components/profile";
import { Projects } from "../components/projects";

export default function Home() {
  return (
    <Preloader>
      <main>
        <Profile />
        <ListeningStatus />
        <Projects />
        <GithubActivity />
        <PixelEarth />
      </main>
    </Preloader>
  );
}
