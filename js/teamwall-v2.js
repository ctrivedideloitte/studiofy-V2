/* The team (home). 256 dots in the shape of "250", on a faint scatter of stars. Two things to play with:
     1. a lens: move the pointer over the dots and the ones under it swell up and turn into portraits (lime or cyan duotone);
        tap and drag on a touch screen. Click a portrait to jump to that person's craft.
     2. the crafts: pick one of the chips (or click a portrait) and the number breaks up into one cluster per craft, the chosen craft
        stays lit and the rest fade back. "Everyone" puts the number together again.
   The crafts are the eight capabilities in SF.capabilities. PLACEHOLDERS until the team data exists: how many designers sit in each craft
   (COUNTS below, they add up to 256) and the portraits (assets/people/leader-N.jpg are stand-ins). Replace both from SF.team when it arrives.
   Reduced motion: no flying about, the layout simply changes. Touch: the lens follows a finger, and the page still scrolls up and down.
   The old wall (drag-and-flip, bubbles) is kept as js/teamwall-v1.js and css/teamwall-v1.css. */
(function () {
  const host = document.getElementById("teamWall");
  if (!host) return;
  const sec = host.closest(".tw-sec");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = matchMedia("(hover: none)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ss = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* a small seeded random, so the wall is the same every visit */
  let seed = 250;
  const rnd = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  /* the number, cell by cell: 11 columns x 10 rows per digit, strokes four cells thick (2 = 82 cells, 5 = 82, 0 = 92: 256 in all) */
  const ROWS = 10, COLS = 11, GAP = 3;
  const D = {
    "2": r => r < 2 || (r > 3 && r < 6) || r > 7 ? [0, 11] : r < 4 ? [7, 11] : [0, 4],
    "5": r => r < 2 || (r > 3 && r < 6) || r > 7 ? [0, 11] : r < 4 ? [0, 4] : [7, 11],
    "0": r => r < 2 || r > 7 ? [0, 11] : null
  };
  const cells = [];
  ["2", "5", "0"].forEach((d, k) => {
    for (let r = 0; r < ROWS; r++) {
      const span = D[d](r), ox = k * (COLS + GAP);
      const cols = span ? Array.from({ length: span[1] - span[0] }, (_, i) => span[0] + i) : [0, 1, 2, 3, 7, 8, 9, 10];
      cols.forEach(c => cells.push([ox + c, r]));
    }
  });
  const GRID_W = COLS * 3 + GAP * 2, N = cells.length;

  /* the crafts */
  const SFd = window.SF || {};
  const caps = (SFd.capabilities || []).map(c => ({ name: c[0], line: c[1] }));
  const COUNTS = [38, 52, 40, 24, 22, 26, 22, 32];                          // PLACEHOLDER split of the 256
  const crafts = (caps.length === COUNTS.length ? caps : COUNTS.map((_, i) => ({ name: "Craft " + (i + 1), line: "" }))).map((c, i) => ({ ...c, n: COUNTS[i] }));
  const disc = [];
  crafts.forEach((c, k) => { for (let j = 0; j < c.n; j++) disc.push(k); });
  for (let i = disc.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [disc[i], disc[j]] = [disc[j], disc[i]]; }
  const members = crafts.map(() => []);
  disc.forEach((k, i) => members[k].push(i));

  host.innerHTML = `
    <canvas class="tw-cv" aria-hidden="true"></canvas>
    <div class="tw-top">
      <h2 class="tw-title">250+ designers<span class="tw-dot">.</span></h2>
      <div class="tw-chips" role="group" aria-label="See the team by craft"></div>
    </div>
    <div class="tw-labels" aria-hidden="true">${crafts.map(c => `<div class="tw-lab"><b>${esc(c.name)}</b><span>${c.n}</span></div>`).join("")}</div>
    <div class="tw-tip" aria-hidden="true"></div>
    <p class="tw-info" aria-live="polite"></p>`;
  const cv = host.querySelector(".tw-cv"), ctx = cv.getContext("2d");
  const chipsEl = host.querySelector(".tw-chips"), top = host.querySelector(".tw-top");
  const labEls = [...host.querySelectorAll(".tw-lab")], tip = host.querySelector(".tw-tip"), info = host.querySelector(".tw-info");
  const chips = ["Everyone"].concat(crafts.map(c => c.name)).map((label, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "chip"; b.textContent = label; b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
    b.addEventListener("click", () => select(i === 0 ? -1 : i - 1));
    chipsEl.append(b); return b;
  });

  const COL = [[198, 243, 30], [51, 240, 255]], CSS = COL.map(c => `rgb(${c})`);
  const dots = cells.map((cell, i) => ({ cell, c: rnd() < 0.5 ? 0 : 1, p: i % 8, k: disc[i], x: 0, y: 0, d: 0, a: 0, tx: 0, ty: 0, td: 0, ta: 1, r: 4.5 + rnd() * 4.5 }));
  const STARS = Array.from({ length: reduce ? 0 : 380 }, () => ({ x: rnd(), y: rnd(), a: 0.1 + rnd() * 0.38, r: 0.5 + rnd() * 1.1 }));

  /* stand-in portraits, tinted lime and cyan once they have loaded */
  const tinted = Array.from({ length: 8 }, () => [null, null]);
  let photosAsked = false;
  function tint(img, col) {
    const s = 128, c = document.createElement("canvas"); c.width = c.height = s;
    const g = c.getContext("2d"), iw = img.naturalWidth, ih = img.naturalHeight, m = Math.min(iw, ih);
    g.drawImage(img, (iw - m) / 2, Math.max(0, (ih - m) * 0.12), m, m, 0, 0, s, s);
    try {
      const id = g.getImageData(0, 0, s, s), a = id.data;
      for (let i = 0; i < a.length; i += 4) {
        const l = clamp(((a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11) / 255) * 1.12);
        a[i] = 11 + (col[0] - 11) * l; a[i + 1] = 11 + (col[1] - 11) * l; a[i + 2] = 10 + (col[2] - 10) * l;
      }
      g.putImageData(id, 0, 0);
    } catch (_) { /* a file opened from disk cannot be read back: the plain photo is shown */ }
    return c;
  }
  function askPhotos() {
    if (photosAsked) return; photosAsked = true;
    for (let p = 0; p < 8; p++) {
      const img = new Image(); img.decoding = "async";
      img.onload = () => { tinted[p][0] = tint(img, COL[0]); tinted[p][1] = tint(img, COL[1]); kick(); };
      img.src = `assets/people/leader-${p + 1}.jpg`;
    }
  }

  /* sizes and layouts */
  let W = 0, H = 0, dpr = 1, field = { x: 0, y: 0, w: 0, h: 0 }, lensR = 120, sel = -1, cluster = null;
  function measure() {
    const hr = host.getBoundingClientRect();
    W = hr.width; H = hr.height; dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + "px"; cv.style.height = H + "px";
    const tb = top.getBoundingClientRect(), g = W < 700 ? 20 : W * 0.03;
    const y0 = tb.bottom - hr.top + (W < 700 ? 16 : 26), y1 = H - (W < 700 ? 118 : 92);
    field = { x: g, y: y0, w: W - g * 2, h: Math.max(160, y1 - y0) };
    lensR = clamp(W * 0.105, 92, 160);
  }
  function layout() {
    const f = field;
    if (sel < 0) {
      const pitch = Math.min((f.w * 0.96) / GRID_W, (f.h * 0.98) / ROWS), gx = f.x + (f.w - pitch * GRID_W) / 2 + pitch / 2, gy = f.y + (f.h - pitch * ROWS) * (W < 700 ? 0.22 : 0.5) + pitch / 2;   // on a phone the number sits up near the chips
      dots.forEach(d => { d.tx = gx + d.cell[0] * pitch; d.ty = gy + d.cell[1] * pitch; d.td = pitch * 0.86; d.ta = 1; });
      cluster = null;
    } else {
      const cols = W < 700 ? 2 : 4, rows = crafts.length / cols, cw = f.w / cols, ch = f.h / rows, LAB = W < 700 ? 40 : 46;
      const Rm = Math.max(30, Math.min(cw * 0.46, (ch - LAB) * 0.5)), maxN = Math.max(...COUNTS);
      const c = Rm / Math.sqrt(maxN), dd = clamp(c * 0.92, 6, 30);
      cluster = crafts.map((_, k) => ({ cx: f.x + (k % cols + 0.5) * cw, cy: f.y + (Math.floor(k / cols) + 0.5) * ch - LAB / 2 + 4, ly: f.y + (Math.floor(k / cols) + 1) * ch - LAB + 4, cw }));
      members.forEach((list, k) => list.forEach((di, j) => {
        const d = dots[di], a = j * 2.39996, r = c * Math.sqrt(j + 0.5);
        d.tx = cluster[k].cx + Math.cos(a) * r; d.ty = cluster[k].cy + Math.sin(a) * r; d.td = dd; d.ta = k === sel ? 1 : 0.16;
      }));
    }
    labEls.forEach((el, k) => {
      el.classList.toggle("on", !!cluster); el.classList.toggle("sel", k === sel);
      if (cluster) { const c = cluster[k]; el.style.left = (c.cx - c.cw / 2) + "px"; el.style.width = c.cw + "px"; el.style.top = c.ly + "px"; }
    });
    if (reduce) dots.forEach(d => { d.x = d.tx; d.y = d.ty; d.d = d.td; d.a = d.ta; });
  }
  function words() {
    if (sel < 0) info.innerHTML = coarse ? "Touch and drag across the dots to meet us. Pick a craft to see how we are made up." : "Move over the dots to meet us. Pick a craft to see how we are made up.";
    else { const c = crafts[sel]; info.innerHTML = `<b>${esc(c.name)}.</b> ${c.n} designers. ${esc(c.line)} <a class="link-arrow" href="services.html">The service catalogue</a>`; }
  }
  function select(k) {
    sel = k === sel ? -1 : k;
    chips.forEach((b, i) => b.setAttribute("aria-pressed", String(i === sel + 1)));
    layout(); words(); kick();
  }

  /* the lens */
  let ptr = { x: 0, y: 0, in: false }, lx = 0, ly = 0, lensAmt = 0, hold = 0, under = null, tipText = "";
  const inField = (x, y) => x >= field.x - 20 && x <= field.x + field.w + 20 && y >= field.y - 30 && y <= field.y + field.h + 30;
  function aim(e) {
    const r = cv.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top;
    const was = ptr.in; ptr.in = inField(ptr.x, ptr.y);
    if (ptr.in && !was) { lx = ptr.x; ly = ptr.y; askPhotos(); }
    clearTimeout(hold); kick();
  }
  cv.addEventListener("pointermove", aim);
  cv.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") aim(e); });
  cv.addEventListener("pointerleave", () => { ptr.in = false; kick(); });
  cv.addEventListener("pointerup", e => { if (e.pointerType !== "mouse") { clearTimeout(hold); hold = setTimeout(() => { ptr.in = false; kick(); }, 1800); } });
  cv.addEventListener("click", () => { if (under && lensAmt > 0.5) select(under.k); });
  cv.style.cursor = "default";

  /* drawing */
  let raf = 0, last = 0, visible = false;
  function frame(t) {
    raf = 0;
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t;
    lensAmt += ((ptr.in ? 1 : 0) - lensAmt) * (1 - Math.exp(-dt * (reduce ? 60 : 9)));
    if (lensAmt < 0.004 && !ptr.in) lensAmt = 0;
    if (ptr.in) { const q = 1 - Math.exp(-dt * (reduce ? 60 : 20)); lx += (ptr.x - lx) * q; ly += (ptr.y - ly) * q; }
    let busy = false;
    for (const d of dots) {
      const q = reduce ? 1 : 1 - Math.exp(-dt * d.r);
      d.x += (d.tx - d.x) * q; d.y += (d.ty - d.y) * q; d.d += (d.td - d.d) * q; d.a += (d.ta - d.a) * q;
      if (Math.abs(d.tx - d.x) + Math.abs(d.ty - d.y) > 0.3 || Math.abs(d.ta - d.a) > 0.01) busy = true;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#fff";
    for (const s of STARS) { ctx.globalAlpha = s.a; ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r, 0, 6.283); ctx.fill(); }
    const k = 2.5 * lensAmt, lensed = [];
    for (const d of dots) {
      let X = d.x, Y = d.y, sc = 1;
      if (lensAmt > 0 && d.a > 0.5) {
        const dx = X - lx, dy = Y - ly, dist = Math.hypot(dx, dy);
        if (dist < lensR) {                                                  // a fisheye: the middle swells, the edge stays put
          const nd = dist / lensR, f = dist > 0.5 ? (lensR * nd * (1 + k) / (1 + k * nd)) / dist : 0;
          X = lx + dx * f; Y = ly + dy * f; sc = Math.min(3.3, (1 + k) / Math.pow(1 + k * nd, 2));
          lensed.push({ d, X, Y, sc }); continue;
        }
      }
      ctx.globalAlpha = d.a; ctx.fillStyle = CSS[d.c]; ctx.beginPath(); ctx.arc(X, Y, Math.max(0, d.d / 2), 0, 6.283); ctx.fill();
    }
    lensed.sort((a, b) => a.sc - b.sc);
    let best = null;
    for (const o of lensed) {
      const d = o.d, rad = Math.max(0, d.d * o.sc / 2);
      ctx.globalAlpha = d.a; ctx.fillStyle = CSS[d.c]; ctx.beginPath(); ctx.arc(o.X, o.Y, rad, 0, 6.283); ctx.fill();
      const pa = ss(1.15, 1.8, o.sc) * lensAmt, img = tinted[d.p][d.c];
      if (pa > 0.01 && img) { ctx.save(); ctx.beginPath(); ctx.arc(o.X, o.Y, rad, 0, 6.283); ctx.clip(); ctx.globalAlpha = pa * d.a; ctx.drawImage(img, o.X - rad, o.Y - rad, rad * 2, rad * 2); ctx.restore(); }
      if (!best || o.sc > best.sc) best = o;
    }
    ctx.globalAlpha = 1;
    if (lensAmt > 0.02) {                                                    // a thin ring marks the lens
      ctx.strokeStyle = "rgba(255,255,255," + (0.16 * lensAmt).toFixed(3) + ")"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(lx, ly, lensR, 0, 6.283); ctx.stroke();
    }
    under = best && best.sc > 1.7 ? best.d : null;
    const text = under ? crafts[under.k].name : "";
    if (text !== tipText) { tipText = text; tip.textContent = text; tip.classList.toggle("on", !!text); }
    if (text) tip.style.transform = `translate3d(${(lx).toFixed(1)}px,${(ly + lensR + 12).toFixed(1)}px,0) translateX(-50%)`;
    cv.style.cursor = under && lensAmt > 0.5 ? "pointer" : "default";
    if (visible && (busy || lensAmt > 0 || ptr.in) && !reduce) raf = requestAnimationFrame(frame);
    else if (reduce && !raf) { /* drawn once; the next event draws again */ }
  }
  function kick() { if (!raf && visible) { last = 0; raf = requestAnimationFrame(frame); } }

  /* start: the dots arrive from all over the field the first time the section comes into view */
  function scatter() { dots.forEach(d => { d.x = field.x + rnd() * field.w; d.y = field.y + rnd() * field.h; d.d = 0; d.a = 0; }); }
  measure(); layout(); words();
  if (reduce) dots.forEach(d => { d.x = d.tx; d.y = d.ty; d.d = d.td; d.a = d.ta; }); else scatter();
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) kick(); }, { threshold: 0, rootMargin: "100px 0px" }).observe(sec);
  /* like the other full-screen moments, the corner showreel steps aside while this one fills the screen */
  const away = () => { const r = sec.getBoundingClientRect(); document.body.classList.toggle("in-team", r.top <= innerHeight * 0.25 && r.bottom >= innerHeight * 0.75); };
  addEventListener("scroll", away, { passive: true }); away();
  let rt = 0;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { measure(); layout(); kick(); }, 80); }, { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); layout(); kick(); });
  window.SFTeamWall = { count: N, select };
})();
