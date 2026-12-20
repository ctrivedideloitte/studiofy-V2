/* Numbers fold, on every number: while the pointer is on the ball in the middle, the construction drawing the "o" was made from
   opens out of it across the whole background: axes, rings, tangents, the squares round it. Lines only, nothing filled. It opens from the ball's edge
   outward and closes back into the ball when the pointer leaves; it can turn round at any point. One unit of the drawing is the ball's radius / 100. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let tries = 0;
  const boot = () => {
    const st = document.querySelector("#statStory .stat-sticky"), cv = document.getElementById("statCanvas");
    if (!st || !cv || !window.__sfStat) { if (++tries < 40) setTimeout(boot, 250); return; }
    const L = (x1, y1, x2, y2, c) => `<line class="${c}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`, C = (r, c) => `<circle class="${c}" r="${r}"/>`;
    const draw = F => { let g = "";   // F: how far the lines run, in units (set from the size of the fold, so nothing is drawn far beyond it)
    g += L(-F, 0, F, 0, "sa-ax") + L(0, -F, 0, F, "sa-ax");                                             // the two centre lines
    g += L(-F, -F, F, F, "sa-d") + L(-F, F, F, -F, "sa-d");                                             // diagonals
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, x = Math.cos(a) * 102, y = Math.sin(a) * 102, tx = -Math.sin(a), ty = Math.cos(a); g += L(x - tx * F, y - ty * F, x + tx * F, y + ty * F, k % 3 ? "sa-d" : "sa-s"); }   // twelve tangents: the "o" is what they leave in the middle
    [102, 144.2, 204].forEach((r, i) => g += C(r, i ? "sa-d" : "sa-o"));                                // the "o", the ring through the square's corners, the double ring
    for (let r = 306, k = 0; r < F; r *= k++ % 2 ? 1.5 : 4 / 3) g += C(Math.round(r), "sa-f");   // rings going on outward (306, 408, 612, 816 …), far enough to fill the fold when the ball is small
    g += `<rect class="sa-s" x="-204" y="-204" width="408" height="408"/>`;
    for (let k = 0; k < 72; k++) { const a = k * Math.PI / 36, c = Math.cos(a), s = Math.sin(a), r2 = k % 6 ? 112 : 122; g += L(c * 106, s * 106, c * r2, s * r2, "sa-t"); }   // a protractor round the "o"
    for (let x = 51; x <= Math.min(1224, F); x += 51) { const h = x % 204 ? 4 : 9; g += L(x, -h, x, h, "sa-t") + L(-x, -h, -x, h, "sa-t") + L(-h, x, h, x, "sa-t") + L(-h, -x, h, -x, "sa-t"); }   // a scale along both centre lines
    [[102, 102], [204, 204], [144.2, 0], [204, 0], [306, 0], [408, 0]].forEach(([x, y]) => { const pts = y ? [[x, y], [-x, y], [x, -y], [-x, -y]] : [[x, 0], [-x, 0], [0, x], [0, -x]]; pts.forEach(([a, b]) => g += `<rect class="sa-n" x="${a - 3.5}" y="${b - 3.5}" width="7" height="7"/>`); });   // small open squares where lines meet
    return g; };
    const lay = document.createElement("div"); lay.className = "stat-arch"; lay.setAttribute("aria-hidden", "true");
    lay.innerHTML = `<svg viewBox="-100 -100 200 200" fill="none"></svg>`; const svg = lay.firstChild; let drawnR = 0;
    st.prepend(lay);
    let Rpx = 100, cxp = 0, cyp = 0, farPx = 900; const open = () => { lay.style.clipPath = `circle(${p ? (Rpx * 0.9 + (farPx - Rpx * 0.9) * ease(p)).toFixed(1) : 0}px at ${cxp.toFixed(1)}px ${cyp.toFixed(1)}px)`; };   // the drawing shows inside a circle that grows out of the ball
    let p = 0, target = 0, raf = 0, last = 0, mx = -1, my = -1, cur = false;
    const UP = 2200, DOWN = 800;                                   // ms to open fully, ms to close
    const rad = b => Math.max(6, window.__sfBallR || 0) || Math.min(b.width, b.height) * 0.37 * 1.1;     // the ball as drawn at this moment (js/app.js draws the photo at 2.2 x the circle): small among the other circles, large at the end
    const place = () => { const a = st.getBoundingClientRect(), b = cv.getBoundingClientRect(), R = rad(b), x = b.left + b.width / 2 - a.left, y = b.top + b.height / 2 - a.top;
      lay.style.setProperty("--ax", x + "px"); lay.style.setProperty("--ay", y + "px"); lay.style.setProperty("--as", R * 2 + "px"); lay.classList.toggle("sm", R < 60);
      Rpx = R; cxp = x; cyp = y; if (Math.abs(R - drawnR) > drawnR * 0.02) { drawnR = R; svg.innerHTML = draw(Math.hypot(a.width, a.height) / R * 100); } farPx = Math.hypot(Math.max(x, a.width - x), Math.max(y, a.height - y)) + 10; };
    const ease = x => x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
    const tick = now => {
      const dt = Math.min(50, now - last); last = now;
      p = target > p ? Math.min(target, p + dt / UP) : Math.max(target, p - dt / DOWN);
      open(); lay.style.opacity = Math.min(1, p * 14);
      raf = p === target ? 0 : requestAnimationFrame(tick);
    };
    const go = t => { if (t === target) return; target = t; if (t) place(); if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const check = () => {
      let on = false;
      if (mx >= 0) {
        const b = cv.getBoundingClientRect();                                             // on every number, not only the last
        if (b.width) on = Math.hypot(mx - (b.left + b.width / 2), my - (b.top + b.height / 2)) <= Math.max(14, rad(b));
      }
      if (on && p) { place(); open(); }      // the ball changes size as the numbers turn: the drawing keeps to it
      if (on !== cur) { cur = on; cv.style.cursor = on ? "pointer" : ""; }
      go(on ? 1 : 0);
    };
    st.addEventListener("pointermove", e => { if (e.pointerType === "touch") return; mx = e.clientX; my = e.clientY; check(); }, { passive: true });
    st.addEventListener("pointerleave", () => { mx = my = -1; check(); }, { passive: true });
    addEventListener("scroll", check, { passive: true });
    addEventListener("resize", () => { if (p) { place(); open(); } }, { passive: true });
    window.__sfArch = () => p;
  };
  boot();
})();
