import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

export type DoodleArt = { src: string; ratio: number };

/** Doodle images in public/doodles, served from /doodles. Read on the server. */
export function doodleArt(): DoodleArt[] {
  const folder = join(process.cwd(), "public", "doodles");
  try {
    return readdirSync(folder)
      .filter(name => /\.svg$/i.test(name))
      .sort()
      .map(name => {
        // The aspect ratio lets the page size each figure before it loads.
        const box = readFileSync(join(folder, name), "utf8").match(/viewBox="[\d.]+ [\d.]+ ([\d.]+) ([\d.]+)"/);
        return { src: `/doodles/${encodeURIComponent(name)}`, ratio: box ? Number(box[1]) / Number(box[2]) : 1 };
      });
  } catch {
    return [];
  }
}
