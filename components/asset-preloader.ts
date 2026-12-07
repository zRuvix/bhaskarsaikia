/**
 * Loads the page's assets behind the intro and reports weighted progress.
 * Heavier files (previews, textures) count for more, so progress tracks the
 * real download work rather than the number of files.
 */
export type PreloadProgress = { loaded: number; total: number; fraction: number };

type Task = { key: string; weight: number; run: () => Promise<unknown> };

const fontLoads = ['400 26px "Nunito"', '700 58px "Tangerine"', '400 13px "Istok Web"'];

function weightFor(url: string) {
  if (/\/previews\/|earth-surface/.test(url)) return 6;
  if (/avatar/.test(url)) return 3;
  if (/\.(wav|mp3|ogg)$/.test(url)) return 2;
  return 1;
}

function loadImage(url: string) {
  const image = new Image();
  image.decoding = "async";
  image.src = url;
  // decode() keeps the bitmap ready, so the real <img> paints without a pop.
  return image.decode().catch(() => new Promise(resolve => {
    if (image.complete) return resolve(undefined);
    image.onload = image.onerror = () => resolve(undefined);
  }));
}

function loadFile(url: string) {
  return fetch(url).then(response => response.arrayBuffer());
}

function sameOrigin(url: string) {
  try { return new URL(url, location.href).origin === location.origin; } catch { return false; }
}

/** Same-origin images and CSS url() masks already rendered under `root`. */
export function collectPageAssets(root: ParentNode) {
  const urls = new Set<string>();
  root.querySelectorAll("img").forEach(img => {
    const src = img.getAttribute("src");
    if (src) urls.add(src);
  });
  root.querySelectorAll<HTMLElement>("[style*='url(']").forEach(element => {
    for (const [, url] of element.getAttribute("style")!.matchAll(/url\(["']?([^"')]+)["']?\)/g)) urls.add(url);
  });
  return [...urls].filter(sameOrigin);
}

export function createPreloader(onProgress: (progress: PreloadProgress) => void) {
  const seen = new Set<string>();
  let loaded = 0;
  let total = 0;
  let pending = 0;
  let best = 0;
  let sealed = false;
  let resolveDone: () => void;
  const done = new Promise<void>(resolve => { resolveDone = resolve; });

  function report() {
    // Late additions grow the total; never let the reported value slide back.
    // Until the page scan is in, hold back the last stretch.
    const raw = total ? loaded / total : 1;
    best = Math.max(best, sealed ? raw : Math.min(raw, .9));
    onProgress({ loaded, total, fraction: best });
    if (sealed && !pending) resolveDone();
  }

  function add(tasks: Task[]) {
    for (const task of tasks) {
      if (seen.has(task.key)) continue;
      seen.add(task.key);
      total += task.weight;
      pending++;
      task.run().catch(() => undefined).finally(() => {
        loaded += task.weight;
        pending--;
        report();
      });
    }
  }

  return {
    done,
    addUrls(urls: string[]) {
      add(urls.map(url => ({
        key: url,
        weight: weightFor(url),
        run: () => /\.(wav|mp3|ogg)$/.test(url) ? loadFile(url) : loadImage(url),
      })));
    },
    addFonts() {
      add(fontLoads.map(font => ({ key: `font:${font}`, weight: 1, run: () => document.fonts.load(font) })));
    },
    /** Call once every known asset is queued. */
    seal() { sealed = true; report(); },
  };
}
