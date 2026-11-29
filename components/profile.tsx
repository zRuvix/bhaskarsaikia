import { ProfileMark } from "./preloader";
import { ThemeToggle } from "./theme-toggle";

export function Profile() {
  return (
    <>
      <header>
        <ProfileMark />
        <div className="identity">
          <h1><ProfileMark name /></h1>
          <p>Designer &amp; developer</p>
        </div>
        <ThemeToggle />
      </header>

      <p className="bio">I build interfaces and explore the space between typography, code, and motion.</p>
    </>
  );
}
