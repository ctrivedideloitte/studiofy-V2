/* Numbers fold, last stop ("1 connected studio"): while the pointer is on the green ball in the middle, the pyramid drawing from
   "Every brief arrives messy" builds itself across the whole background of the fold; when the pointer leaves it runs back to nothing.
   The drawing is a copy of that SVG, driven by the same --p (css/build.css). It can turn round at any point. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let tries = 0;
  const boot = () => {
    const st = document.querySelector("#statStory .stat-sticky"), cv = document.getElementById("statCanvas"), src = document.querySelector(".bd-v-pyr");
    if (!st || !cv || !src || !window.__sfStat) { if (++tries < 40) setTimeout(boot, 250); return; }
    const lay = document.createElement("div"); lay.className = "stat-arch"; lay.setAttribute("aria-hidden", "true");
    const svg = src.cloneNode(true); svg.classList.remove("bd-v"); const d = svg.querySelector("defs"); if (d) d.remove();
    lay.appendChild(svg); st.prepend(lay);
    let p = 0, target = 0, raf = 0, last = 0, mx = -1, my = -1, cur = false;
    const UP = 2600, DOWN = 900;                                   // ms to build fully, ms to run back
    const place = () => { const a = st.getBoundingClientRect(), b = cv.getBoundingClientRect(); const S = Math.max(a.width * 0.75, a.height * 1.2); lay.style.setProperty("--ax", (b.left + b.width / 2 - a.left - S * 0.1) + "px"); lay.style.setProperty("--ay", (b.top + b.height / 2 - a.top) + "px"); lay.style.setProperty("--as", S + "px");   /* a little left of the ball, so the four named bands read beside it */ };
    const tick = now => {
      const dt = Math.min(50, now - last); last = now;
      p = target > p ? Math.min(target, p + dt / UP) : Math.max(target, p - dt / DOWN);
      lay.style.setProperty("--p", p.toFixed(4));
      raf = p === target ? 0 : requestAnimationFrame(tick);
    };
    const go = t => { if (t === target) return; target = t; if (t) place(); if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const check = () => {
      let on = false;
      if (mx >= 0) {
        const s = window.__sfStat.stops(), end = s[s.length - 1], b = cv.getBoundingClientRect();
        if (b.width && scrollY >= end - innerHeight * 0.2 && scrollY <= end + innerHeight * 0.5) on = Math.hypot(mx - (b.left + b.width / 2), my - (b.top + b.height / 2)) <= Math.min(b.width, b.height) * 0.37 + 4;
      }
      if (on !== cur) { cur = on; cv.style.cursor = on ? "pointer" : ""; }
      go(on ? 1 : 0);
    };
    st.addEventListener("pointermove", e => { if (e.pointerType === "touch") return; mx = e.clientX; my = e.clientY; check(); }, { passive: true });
    st.addEventListener("pointerleave", () => { mx = my = -1; check(); }, { passive: true });
    addEventListener("scroll", check, { passive: true });
    addEventListener("resize", () => { if (p) place(); }, { passive: true });
  };
  boot();
})();
