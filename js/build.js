/* F2: the fold is pinned and everything in it follows the scroll. --p goes 0..1 over the pinned stretch (it finishes a little early, so the last step can be read). */
(function () {
  const sec = document.querySelector(".build"); if (!sec) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || innerWidth <= 860) { sec.style.setProperty("--p", 1); return; }
  let raf = 0, last = -1;
  const paint = () => { raf = 0; const r = sec.getBoundingClientRect(), span = Math.max(1, r.height - innerHeight);
    /* the heading starts as the fold comes in, so the screen is never empty */
    const p = Math.min(1, Math.max(0, (innerHeight * 0.55 - r.top) / (span * 0.92 + innerHeight * 0.55)));
    if (Math.abs(p - last) > 0.0005) { last = p; sec.style.setProperty("--p", p.toFixed(4)); } };
  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(paint); }, { passive: true });
  addEventListener("resize", paint); paint();
})();
