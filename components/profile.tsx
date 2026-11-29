import { ThemeToggle } from "./theme-toggle";

export function Profile() {
  return (
    <>
      <header>
        <div className="monogram" aria-hidden="true">a.</div>
        <div className="identity">
          <h1>Arex</h1>
          <p>Designer &amp; developer</p>
        </div>
        <ThemeToggle />
      </header>

      <p className="bio">I build interfaces and explore the space between typography, code, and motion.</p>
    </>
  );
}
