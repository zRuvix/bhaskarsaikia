"use client";

/**
 * Reveals every `[data-reveal]` element under `root` as it scrolls into view.
 * Elements already on screen when the intro ends follow the curtain's wave
 * (`wave` returns ms from now for a viewport point); later ones stagger in.
 * The animation itself lives in CSS, keyed on `data-revealed` and timed by
 * `--reveal-delay`.
 */
export function startReveal(root: HTMLElement, wave?: (x: number, y: number) => number, waveEnds = 0) {
  let batchAt = 0;
  let batch = 0;

  const io = new IntersectionObserver(entries => {
    const now = performance.now();
    if (now - batchAt > 160) batch = 0;
    batchAt = now;
    const shown = entries
      .filter(entry => entry.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left);
    for (const { target, boundingClientRect: box } of shown) {
      const element = target as HTMLElement;
      io.unobserve(element);
      const delay = wave && now < waveEnds
        ? wave(Math.max(box.left, Math.min(box.right, box.left + 40)), box.top + Math.min(box.height / 2, 24)) + 60
        : batch++ * 70;
      element.style.setProperty("--reveal-delay", `${Math.max(0, Math.round(delay))}ms`);
      element.dataset.revealed = "";
      element.dispatchEvent(new CustomEvent("reveal", { detail: { delay } }));
    }
  }, { rootMargin: "0px 0px -6% 0px" });

  const watch = (node: ParentNode) => {
    if (node instanceof HTMLElement && node.matches("[data-reveal]:not([data-revealed])")) io.observe(node);
    node.querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed])").forEach(element => io.observe(element));
  };
  watch(root);

  // Sections that arrive later (live listening status, visitor count) reveal too.
  const mutations = new MutationObserver(records => {
    for (const record of records) record.addedNodes.forEach(node => {
      if (node instanceof HTMLElement) watch(node);
    });
  });
  mutations.observe(root, { childList: true, subtree: true });

  return () => {
    io.disconnect();
    mutations.disconnect();
  };
}
