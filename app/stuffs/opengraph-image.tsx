import { ImageResponse } from "next/og";
import { siteConfig } from "../../config";

export const alt = `stuffs. — ${siteConfig.stuffs.intro} A page by ${siteConfig.myInfo.name}.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const bg = "#0b0b0b";
const text = "#f2f2f2";
const muted = "#8c8c8c";

/** Fetch only the glyphs we draw, as a TrueType file Satori can read. */
async function bricolage(weight: number, glyphs: string) {
  try {
    const css = await fetch(
      `https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@${weight}&text=${encodeURIComponent(glyphs)}`,
    ).then(response => response.text());
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    return url ? await fetch(url).then(response => response.arrayBuffer()) : null;
  } catch {
    return null;
  }
}

export default async function Image() {
  const { name } = siteConfig.myInfo;
  const { intro } = siteConfig.stuffs;
  const [bold, regular] = await Promise.all([
    bricolage(800, "stuffs."),
    bricolage(500, `${intro}${name}/ `),
  ]);
  const fonts = [
    bold && { name: "Bricolage", data: bold, weight: 800 as const, style: "normal" as const },
    regular && { name: "Bricolage", data: regular, weight: 500 as const, style: "normal" as const },
  ].filter(font => !!font);

  return new ImageResponse(
    (
      <div style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        position: "relative",
        padding: "72px 84px",
        background: bg,
        color: text,
        fontFamily: "Bricolage",
        overflow: "hidden",
      }}>
        {/* The same faint word that sits behind the page. */}
        <div style={{
          position: "absolute",
          right: -30,
          bottom: -120,
          fontSize: 420,
          fontWeight: 800,
          letterSpacing: "-0.06em",
          color: "#131313",
          lineHeight: 1,
        }}>
          stuffs
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 30, fontWeight: 500, color: muted }}>
          <div style={{ width: 14, height: 14, borderRadius: 4, background: text }} />
          {name}
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 210, fontWeight: 800, letterSpacing: "-0.055em", lineHeight: 0.9 }}>stuffs.</div>
          <div style={{ marginTop: 30, fontSize: 40, fontWeight: 500, color: muted, letterSpacing: "-0.01em" }}>{intro}</div>
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
