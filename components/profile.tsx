import { Fragment, type CSSProperties } from "react";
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
          <p data-reveal="rise">{siteConfig.myInfo.role}</p>
        </div>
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
