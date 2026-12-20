/* F2: the fold is pinned and everything in it follows the scroll. --p goes 0..1 over the pinned stretch (it finishes a little early, so the last step can be read). */
(function () {
  const sec = document.querySelector(".build"); if (!sec) return;
  /* the drawing toggle: Studiofy logo or 3D pyramid (remembered on this browser) */
  { const art = sec.querySelector(".bd-art"), bs = [...sec.querySelectorAll(".bd-tog button")];
    const set = v => { art.dataset.v = v; bs.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === v))); try { localStorage.setItem("sf_bd", v); } catch (e) {} };
    let v0 = "logo"; try { v0 = localStorage.getItem("sf_bd") || "logo"; } catch (e) {}
    set(v0); bs.forEach(b => b.addEventListener("click", () => set(b.dataset.v))); }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || innerWidth <= 860) { sec.style.setProperty("--p", 1); return; }
  let raf = 0, last = -1;
  const paint = () => { raf = 0; const r = sec.getBoundingClientRect(), span = Math.max(1, r.height - innerHeight);
    /* the heading starts as the fold comes in, so the screen is never empty */
    const p = Math.min(1, Math.max(0, (innerHeight * 0.55 - r.top) / (span * 0.92 + innerHeight * 0.55)));
    if (Math.abs(p - last) > 0.0005) { last = p; sec.style.setProperty("--p", p.toFixed(4)); } };
  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(paint); }, { passive: true });
  addEventListener("resize", paint); paint();
})();
