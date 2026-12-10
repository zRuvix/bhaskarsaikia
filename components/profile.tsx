import { Fragment, type CSSProperties } from "react";
import { siteConfig } from "../config";
import { ProfileMark } from "./preloader";
import { ThemeToggle } from "./theme-toggle";
import { GiftIcon, GithubInkIcon, XInkIcon } from "./animated-icons";

export function Profile() {
  return (
    <>
      <div className="pixelObservatory" aria-hidden="true" data-reveal="rise">
        <span className="headerStars" />
        <span className="shootingStar" />
      </div>
      <header>
        <ProfileMark />
        <div className="identity">
          <h1><ProfileMark name /></h1>
          <p data-reveal="rise">{siteConfig.myInfo.role}</p>
        </div>
        <nav className="socialLinks" aria-label="Links" data-reveal="rise">
          <a className="stuffsNavLink" data-ai-trigger="" href="/stuffs" aria-label="Stuffs: free things and deals" title="Free stuff & deals">
            <GiftIcon size={20} />
          </a>
          <a data-ai-trigger="" href={`https://x.com/${siteConfig.socials.x}`} target="_blank" rel="noreferrer" aria-label={`X (@${siteConfig.socials.x})`} title={`@${siteConfig.socials.x} on X`}>
            <XInkIcon />
          </a>
          <a data-ai-trigger="" href={`https://github.com/${siteConfig.github.username}`} target="_blank" rel="noreferrer" aria-label={`GitHub (${siteConfig.github.username})`} title={`${siteConfig.github.username} on GitHub`}>
            <GithubInkIcon />
          </a>
        </nav>
        <ThemeToggle />
      </header>

      <p className="bio" data-reveal="words">
        {siteConfig.myInfo.bio.split(" ").map((word, index) => (
          <Fragment key={index}>
            {index > 0 && " "}
            <span style={{ "--i": index } as CSSProperties}>{word}</span>
          </Fragment>
        ))}
      </p>
    </>
  );
}
