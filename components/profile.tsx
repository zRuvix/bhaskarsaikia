import { Fragment, type CSSProperties } from "react";
import { siteConfig } from "../config";
import { ProfileMark } from "./preloader";
import { ThemeToggle } from "./theme-toggle";
import { GithubLogo, XLogo } from "./brand-icons";
import Gift from "reicon-react/icons/Gift";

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
          <a className="stuffsNavLink" href="/stuffs" aria-label="Stuffs: free things and deals" title="Free stuff & deals">
            <Gift weight="Filled" size={20} aria-hidden="true" />
          </a>
          <a href={`https://x.com/${siteConfig.socials.x}`} target="_blank" rel="noreferrer" aria-label={`X (@${siteConfig.socials.x})`} title={`@${siteConfig.socials.x} on X`}>
            <XLogo />
          </a>
          <a href={`https://github.com/${siteConfig.github.username}`} target="_blank" rel="noreferrer" aria-label={`GitHub (${siteConfig.github.username})`} title={`${siteConfig.github.username} on GitHub`}>
            <GithubLogo />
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
