import { ImageResponse } from "next/og";
import { siteConfig } from "../../config";

export const alt = `stuffs. — ${siteConfig.stuffs.intro} A fanned stack of colourful cards, curated by ${siteConfig.myInfo.name}.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const ink = "#0b0b0b";
const paper = "#f2f2f2";
const muted = "#8c8c8c";

/** A loose hand of cards, back to front. Each shows one big glyph, no real offers. */
const cards = [
  { glyph: "%", bg: "#2a2a2a", fg: "#f2f2f2", x: 708, y: 168, r: -17 },
  { glyph: "+", bg: "#7fb8c9", fg: "#0b0b0b", x: 776, y: 118, r: -6 },
  { glyph: "$0", bg: "#f2ece0", fg: "#0b0b0b", x: 840, y: 104, r: 6 },
  { glyph: "*", bg: "#f3b36b", fg: "#1a1206", x: 922, y: 140, r: 17 },
];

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
    bricolage(800, `stuffs.${cards.map(card => card.glyph).join("")}free`),
    bricolage(500, `${intro}${name}/ grab it`),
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
        position: "relative",
        background: ink,
        color: paper,
        fontFamily: "Bricolage",
        overflow: "hidden",
      }}>
        {cards.map(card => (
          <div key={card.glyph} style={{
            position: "absolute",
            left: card.x,
            top: card.y,
            width: 236,
            height: 330,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "22px 24px",
            borderRadius: 30,
            background: card.bg,
            color: card.fg,
            transform: `rotate(${card.r}deg)`,
            boxShadow: "0 30px 60px rgba(0,0,0,.55)",
          }}>
            <div style={{ display: "flex", fontSize: card.glyph.length > 1 ? 84 : 104, fontWeight: 800, letterSpacing: "-0.06em", lineHeight: .9 }}>
              {card.glyph}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ width: 150, height: 9, borderRadius: 5, background: card.fg, opacity: .3 }} />
              <div style={{ width: 96, height: 9, borderRadius: 5, background: card.fg, opacity: .18 }} />
            </div>
          </div>
        ))}

        {/* A tag tied onto the top card. */}
        <div style={{
          position: "absolute",
          left: 1000,
          top: 448,
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "10px 20px 10px 14px",
          borderRadius: 999,
          background: paper,
          color: ink,
          fontSize: 30,
          fontWeight: 800,
          letterSpacing: "-0.02em",
          transform: "rotate(-9deg)",
          boxShadow: "0 16px 30px rgba(0,0,0,.45)",
        }}>
          <div style={{ width: 14, height: 14, borderRadius: 999, background: ink }} />
          free
        </div>

        <div style={{
          position: "absolute",
          left: 84,
          top: 72,
          bottom: 72,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 28, fontWeight: 500, color: muted }}>
            <div style={{ width: 14, height: 14, borderRadius: 4, background: paper }} />
            {name} / stuffs
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 196, fontWeight: 800, letterSpacing: "-0.055em", lineHeight: .9 }}>stuffs.</div>
            <div style={{ marginTop: 26, fontSize: 36, fontWeight: 500, color: muted, letterSpacing: "-0.01em", maxWidth: 560 }}>
              {intro}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 24, fontWeight: 500, color: paper }}>
            grab it
            <div style={{ width: 44, height: 2, background: paper }} />
          </div>
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
