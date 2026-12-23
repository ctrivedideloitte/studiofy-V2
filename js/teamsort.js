/* People, Sort (21 Dec). The behaviour is that of the Play wall recreation Chitranssh supplied (play-react: src/wallGeometry.js, wallPresentation.js); only the
   behaviour, none of its pictures or data. One row per location under its name. Nothing repeats (21 Dec, later): each location is there once and each person once, so a studio of two is a row of two.
   The wall can be dragged, flicked or wheeled any way, but it has edges. As on the reference the whole wall moves as one, sideways as well (22 Dec): left and right it stops at the longest row, so a short row runs out before a long one does; up and down it stops at the first and last location.
   Once the last location is reached, the wheel goes on to the next fold of the page (and from the first, back to the one before).
   Dragging follows the hand, a flick glides on for 900ms, the wheel is followed with a little lag.
   Photos are black and white and turn to colour under the pointer. js/teamwall.js hands over the groups and calls show(true / false). */
window.sfTeamSort = function (box, groups) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const M = { follow: 0.12, glide: 900, win: 100, minV: 40, maxV: 4000, dragAt: 6, wheel: 0.8, key: 120, settle: 0.05 };
  const esc = t => String(t).replace(/[<>&"]/g, "");
  const ini = n => n.split(/\s+/).map(w => w[0] || "").join("").slice(0, 2).toUpperCase();
  const wrap = (v, period, margin) => ((v + margin) % period + period) % period - margin;
  const cubic = p => 1 - Math.pow(1 - p, 3);
  let W = 0, H = 0, tw = 0, th = 0, gap = 0, band = 0, stepX = 0, stepY = 0, cells = [], rows = [], on = false, raf = 0, built = "", minY = 0, maxY = 0;
  const mo = { x: 0, y: 0, tx: 0, ty: 0, drag: null, glide: null, samples: [], dragged: false, last: 0 };
  const gutter = () => Math.max(Math.min(88, Math.max(20, W * 0.061)), (W - 1264) / 2);

  function build() {
    const r = box.getBoundingClientRect(); W = r.width; H = r.height; if (!W || !H) return;
    tw = W <= 480 ? 116 : W <= 810 ? 150 : W < 1600 ? 184 : 224; th = Math.round(tw * 1.25); gap = Math.round(tw * 0.14); band = W <= 810 ? 46 : 58;
    const key = tw + "|" + Math.ceil(W / 200) + "|" + Math.ceil(H / 200); if (key === built) return; built = key;
    stepX = tw + gap; stepY = th + gap + band;
    box.textContent = ""; cells = []; rows = [];
    box.style.setProperty("--ts-w", tw + "px"); box.style.setProperty("--ts-h", th + "px");
    const frag = document.createDocumentFragment();
    for (let row = 0; row < groups.length; row++) {
      const g = groups[row], n = g.people.length;
      const lab = document.createElement("div"); lab.className = "ts-lab"; lab.innerHTML = `<b>${esc(g.name)}</b>${g.studio ? `<em>(${esc(g.studio)})</em>` : ""}<span>${n}</span>`;
      frag.appendChild(lab); const gx0 = Math.round(gutter()); rows.push({ el: lab, n, y: row * stepY, x: gx0, tx: gx0, maxX: gx0, minX: gx0 });
      for (let c = 0; c < n; c++) {
        const p = g.people[c], el = document.createElement("figure"); el.className = "ts-t" + (p.photo ? "" : " no-ph");
        el.dataset.src = p.photo || ""; el.innerHTML = `<div class="ts-in">${p.photo ? "" : `<span class="tw-ini">${esc(ini(p.name))}</span>`}<figcaption>${esc(p.name)}</figcaption></div>`;
        frag.appendChild(el); cells.push({ el, row: rows[row], x: c * stepX, y: row * stepY + band, shown: false, img: false });
      }
    }
    box.appendChild(frag);
    /* the edges: the first photo of a row sits on the gutter, the last photo of the longest row stops at the right gutter; the first location sits under the menu, the last one above the Mix / Sort switch */
    const tall = groups.length * stepY - gap;
    maxY = W <= 810 ? 78 : 104; minY = Math.min(maxY, H - (W <= 810 ? 110 : 140) - tall);
    mo.y = mo.ty = maxY; mo.glide = mo.drag = null;
  }
  function place() {
    for (const c of cells) {
      const x = c.x + c.row.x, y = c.y + mo.y, vis = x > -tw && x < W && y > -th && y < H;
      if (vis) { c.px = x; c.py = y; c.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
        if (!c.img && c.el.dataset.src) { c.img = true; const im = new Image(); im.decoding = "async"; im.alt = ""; im.draggable = false; im.src = c.el.dataset.src; c.el.firstChild.prepend(im); } }   // a photo is fetched the first time its tile comes on screen
      if (vis !== c.shown) { c.shown = vis; c.el.style.display = vis ? "block" : "none"; }
    }
    const gx = Math.round(gutter());
    for (const r of rows) { const y = r.y + mo.y, vis = y > -band && y < H; r.el.style.display = vis ? "flex" : "none"; if (vis) r.el.style.transform = `translate3d(${gx}px,${y.toFixed(1)}px,0)`; }
  }
  function advance(now) {
    const s = Math.min(0.05, (now - mo.last) / 1000) || 1 / 60; mo.last = now;
    if (mo.glide) { const g = mo.glide, pr = Math.min(1, Math.max(0, (now - g.start) / M.glide)), d = cubic(pr), x = g.dx * d, y = g.dy * d;
      rows.forEach(r => { r.x += x - g.x; r.tx += x - g.x; }); mo.y += y - g.y; mo.ty += y - g.y; g.x = x; g.y = y; if (pr === 1) mo.glide = null; }
    const a = 1 - Math.pow(1 - M.follow, s * 60); let side = false;
    /* 23 Dec: sideways the wall stops where the longest row ON SCREEN ends (it used to run on to the end of the longest row anywhere, which left the screen empty and felt stuck) */
    { let most = 0; for (const r of rows) { const y = r.y + mo.ty; if (y > -stepY * 0.5 && y < H - band - th * 0.4) most = Math.max(most, r.n); } if (!most) most = Math.max(...rows.map(r => r.n));
      const lim = Math.min(rows[0].maxX, W - rows[0].maxX - (most * stepX - gap)); for (const r of rows) r.minX = lim; }
    if (!mo.drag) mo.y += (mo.ty - mo.y) * a;
    for (const r of rows) { r.tx = Math.min(r.maxX, Math.max(r.minX, r.tx)); if (mo.drag) r.x = Math.min(r.maxX, Math.max(r.minX, r.x)); if (!mo.drag) r.x += (r.tx - r.x) * a; if (Math.abs(r.tx - r.x) > M.settle) side = true; else r.x = r.tx; }
    mo.ty = Math.min(maxY, Math.max(minY, mo.ty)); mo.y = Math.min(maxY, Math.max(minY, mo.y));   // the wall stops at its edges
    const moving = !!(mo.drag || mo.glide || side || Math.abs(mo.ty - mo.y) > M.settle);
    if (!moving) mo.y = mo.ty;
    return moving;
  }
  const rowAt = clientY => { const y = clientY - box.getBoundingClientRect().top - mo.y; let best = rows[0]; for (const r of rows) if (y >= r.y - gap / 2) best = r; return best; };
  const tick = now => { raf = 0; if (!on) return; const moving = advance(now); place(); box.classList.toggle("is-moving", moving); if (moving) raf = requestAnimationFrame(tick); };
  const kick = () => { if (on && !raf) { mo.last = performance.now(); raf = requestAnimationFrame(tick); } };

  box.addEventListener("pointerdown", e => { if (!on || e.button > 0) return; mo.glide = null; mo.ty = mo.y; rows.forEach(r => { r.tx = r.x; }); mo.drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, id: e.pointerId, row: rowAt(e.clientY) }; mo.dragged = false; mo.samples = [[e.timeStamp, e.clientX, e.clientY]]; try { box.setPointerCapture(e.pointerId); } catch (err) {} box.classList.add("is-drag"); kick(); });
  box.addEventListener("pointermove", e => { const d = mo.drag; if (!d || e.pointerId !== d.id) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; rows.forEach(r => { r.x += dx; r.tx += dx; }); mo.y += dy; mo.ty += dy; d.x = e.clientX; d.y = e.clientY;
    if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > M.dragAt) mo.dragged = true; mo.samples.push([e.timeStamp, e.clientX, e.clientY]); while (mo.samples.length > 2 && e.timeStamp - mo.samples[0][0] > M.win) mo.samples.shift(); kick(); });
  const end = (e, cancelled) => { const d = mo.drag; if (!d || e.pointerId !== d.id) return; mo.drag = null; box.classList.remove("is-drag"); const a = mo.samples[0], b = mo.samples[mo.samples.length - 1];
    if (cancelled || reduce || !mo.dragged || b[0] === a[0] || e.timeStamp - b[0] > M.win) return kick();
    let vx = (b[1] - a[1]) / ((b[0] - a[0]) / 1000), vy = (b[2] - a[2]) / ((b[0] - a[0]) / 1000); const sp = Math.hypot(vx, vy); if (sp < M.minV) return kick();
    if (sp > M.maxV) { vx *= M.maxV / sp; vy *= M.maxV / sp; }
    mo.glide = { start: performance.now(), dx: vx * M.glide / 3000, dy: vy * M.glide / 3000, x: 0, y: 0, row: d.row }; kick(); };
  box.addEventListener("pointerup", e => end(e, false)); box.addEventListener("pointercancel", e => end(e, true));
  /* the wheel moves the wall, both ways (a trackpad pans it freely); it is kept from the page while Sort is on */
  /* the wheel moves the wall, both ways. At the last location a wheel down is left to the page, so it goes on to the next fold; at the first, a wheel up goes back.
     It is listened for on the window, ahead of the fold scroller (js/folds.js), which would otherwise take every vertical wheel. */
  addEventListener("wheel", e => { if (!on || !box.contains(e.target)) return;
    const k = (e.deltaMode === 1 ? 16 : 1) * M.wheel; let dx = e.deltaX, dy = e.deltaY; if (e.shiftKey && !dx) { dx = dy; dy = 0; }
    if (Math.abs(dy) > Math.abs(dx) && ((dy > 0 && mo.ty <= minY + 1) || (dy < 0 && mo.ty >= maxY - 1))) return;   // nothing more this way: the page takes it
    e.preventDefault(); e.stopImmediatePropagation(); mo.glide = null; rows.forEach(r => { r.tx -= dx * k; }); mo.ty -= dy * k; kick(); }, { passive: false, capture: true });
  addEventListener("keydown", e => { if (!on) return; const d = { ArrowLeft: [M.key, 0], ArrowRight: [-M.key, 0], ArrowUp: [0, M.key], ArrowDown: [0, -M.key] }[e.key]; if (!d) return; e.preventDefault(); mo.glide = null; rows.forEach(r => { r.tx += d[0]; }); mo.ty += d[1]; kick(); });
  addEventListener("resize", () => { if (on) { build(); place(); reveal(); } });

  /* tiles come in nearest the middle first, 30ms apart */
  function reveal() {
    const cx = (W - tw) / 2, cy = (H - th) / 2, vis = cells.filter(c => c.shown).sort((a, b) => Math.hypot(a.px - cx, a.py - cy) - Math.hypot(b.px - cx, b.py - cy));
    cells.forEach(c => { c.el.classList.remove("in"); c.el.style.removeProperty("--d"); });
    void box.offsetWidth;
    vis.forEach((c, i) => c.el.style.setProperty("--d", (100 + Math.min(i, 40) * 30) + "ms"));
    cells.forEach(c => c.el.classList.add("in"));
  }
  return { show(v) { on = v; if (v) { built = ""; build(); place(); reveal(); kick(); } else { cells.forEach(c => c.el.classList.remove("in")); } }, state: () => ({ y: mo.y, cells: cells.length, shown: cells.filter(c => c.shown).length, minY, maxY, rowX: rows.map(r => Math.round(r.x)).join(','), rowMin: rows.map(r => Math.round(r.minX)).join(',') }) };
};
