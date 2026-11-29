import { siteConfig } from "../config";
import { ProfileMark } from "./preloader";
import { ThemeToggle } from "./theme-toggle";

export function Profile() {
  return (
    <>
      <header>
        <ProfileMark />
        <div className="identity">
          <h1><ProfileMark name /></h1>
          <p>{siteConfig.myInfo.role}</p>
        </div>
        <ThemeToggle />
      </header>

      <p className="bio">{siteConfig.myInfo.bio}</p>
    </>
  );
}
