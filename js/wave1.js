/* Studiofy wave 1: seven ideas taken from the reference sites and rebuilt in our own language.
   1 hero line with round photos   2 compact pill nav and brush hover   3 statement lit word by word
   4 the four moves on a drawn path   5 discs falling onto the footer   6 buttons that follow the cursor
   7 lime circle between pages
   Runs after app.js. Everything respects prefers-reduced-motion. */
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- 1. hero line: two round photos that trade places ---------- */
  $$(".hero-tag .hchip").forEach((chip, k) => {
    const imgs = $$("img", chip); if (!imgs.length) return;
    let i = 0; imgs[0].classList.add("on");
    if (reduce || imgs.length < 2) return;
    setTimeout(() => setInterval(() => { imgs[i].classList.remove("on"); i = (i + 1) % imgs.length; imgs[i].classList.add("on"); }, 2800), 1400 + k * 1300);
  });

  /* ---------- 2. compact pill nav, brush under the links ---------- */
  const hdr = $("#hdr"), bar = hdr && $(".bar", hdr);
  if (bar) {
    const dot = document.createElement("button");
    dot.className = "bar-dot"; dot.type = "button"; dot.setAttribute("aria-label", "Show the menu"); dot.setAttribute("aria-expanded", "false"); dot.innerHTML = "<i></i><i></i><i></i>";
    bar.insertBefore(dot, $("#menuBtn", bar));
    dot.addEventListener("click", () => { const p = bar.classList.toggle("pinned"); dot.setAttribute("aria-expanded", String(p)); });
    const onS = () => {
      const c = scrollY > 160 && innerWidth > 860;
      if (c !== hdr.classList.contains("compact")) { hdr.classList.toggle("compact", c); bar.classList.remove("pinned"); dot.setAttribute("aria-expanded", "false"); }
    };
    addEventListener("scroll", onS, { passive: true }); addEventListener("resize", onS); onS();
  }

  /* ---------- 3. statement: every word lights as you scroll, pills pop in ---------- */
  const stmtSec = $("#statement"), stmt = $("#stmt");
  if (stmt && stmtSec) {
    const units = [];
    const wrap = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const parts = n.textContent.split(/(\s+)/), frag = document.createDocumentFragment();
          parts.forEach(p => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(" ")); return; }
            const s = document.createElement("span"); s.className = "sw";
            s.innerHTML = p;
            frag.appendChild(s); units.push(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.classList.contains("pill")) units.push(n);
        else if (n.nodeType === 1) wrap(n);
      });
    };
    wrap(stmt);
    const last = units[units.length - 1];
    if (last && /\.$/.test(last.textContent)) last.innerHTML = last.textContent.slice(0, -1) + '<span class="fstop">.</span>';
    const paint = () => {
      const r = stmtSec.getBoundingClientRect(), p = reduce ? 1 : clamp(-r.top / Math.max(1, r.height - innerHeight));
      units.forEach((u, i) => u.classList.toggle("lit", p >= 0.06 + (i / units.length) * 0.82));
    };
    let tk = false; addEventListener("scroll", () => { if (!tk) { tk = true; requestAnimationFrame(() => { tk = false; paint(); }); } }, { passive: true }); addEventListener("resize", paint); paint();
  }

  /* ---------- 4. the four moves on one drawn line ---------- */
  const host = $('.pr-section [data-render="pathflow"]');   /* the drawn-line version is parked: the home page now uses the process panel (app.js) */
  if (host && window.SF && SF.moves) {
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    host.innerHTML = `<div class="pathflow" id="pathflow"><svg class="pf-svg" aria-hidden="true"><path class="pf-base"/><path class="pf-fill"/></svg><ol class="pf-list">${SF.moves.map((m, i) => `<li class="pf-step" data-i="${i}"><span class="pf-node"></span><div class="pf-text"><span class="pf-n">${String(i + 1).padStart(2, "0")}</span><h3 class="pf-name">${esc(m[0])}</h3><p class="pf-desc">${esc(m[1])}</p></div></li>`).join("")}</ol></div>`;
    const pf = $("#pathflow"), base = $(".pf-base", pf), fill = $(".pf-fill", pf), steps = $$(".pf-step", pf), nodes = $$(".pf-node", pf);
    let pts = [], lens = [], total = 1, cur = 0, tgt = 0, raf = 0, last = 0, tailLen = 150;
    const f = n => n.toFixed(1);
    function build() {
      const hr = pf.getBoundingClientRect(), W = hr.width, H = hr.height;
      pts = nodes.map(n => { const r = n.getBoundingClientRect(); return { x: r.left + r.width / 2 - hr.left, y: r.top + r.height / 2 - hr.top }; });
      const narrow = W < 760;
      /* the line runs on, down to the top of the green panel below, and melts away as it reaches it */
      const nxt = document.querySelector(".stat-story"), ext = nxt ? Math.max(0, Math.round(nxt.getBoundingClientRect().top - hr.bottom)) : 0, Hs = H + ext, svg = $(".pf-svg", pf);
      svg.style.height = Hs + "px";
      let d = `M${f(pts[0].x + (narrow ? 0 : 60))} -10 C${f(pts[0].x + (narrow ? 0 : 60))} ${f(pts[0].y * 0.5)} ${f(pts[0].x)} ${f(pts[0].y - 70)} ${f(pts[0].x)} ${f(pts[0].y)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const A = pts[i], B = pts[i + 1], g = B.y - A.y;
        if (narrow) { d += ` C${f(A.x + 34)} ${f(A.y + g * 0.33)} ${f(B.x + 34)} ${f(B.y - g * 0.33)} ${f(B.x)} ${f(B.y)}`; continue; }
        /* a curl: down the line, out to one side, back over itself and on (a prolate trochoid, so both ends head straight down) */
        const s = i % 2 === 0 ? -1 : 1, span = Math.min(g * 0.5, 230), c = span / (2 * Math.PI), dd = c * 1.7, mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2, y0 = my - span / 2, y1 = my + span / 2;
        d += ` C${f(A.x)} ${f(A.y + (y0 - A.y) * 0.45)} ${f(mx)} ${f(y0 - (y0 - A.y) * 0.4)} ${f(mx)} ${f(y0)}`;
        for (let q = 1; q <= 44; q++) { const th = Math.PI + (q / 44) * 2 * Math.PI; d += ` L${f(mx + s * dd * (1 + Math.cos(th)))} ${f(y0 + c * (th - Math.PI) - dd * Math.sin(th))}`; }
        d += ` C${f(mx)} ${f(y1 + (B.y - y1) * 0.4)} ${f(B.x)} ${f(B.y - (B.y - y1) * 0.45)} ${f(B.x)} ${f(B.y)}`;
      }
      const E = pts[pts.length - 1];
      const D = Math.max(120, Hs - E.y); tailLen = D;
      d += ` C${f(E.x)} ${f(E.y + D * 0.34)} ${f(E.x + (narrow ? 20 : 90))} ${f(E.y + D * 0.62)} ${f(E.x + (narrow ? 44 : 250))} ${f(Hs)}`;
      pf.style.setProperty("--pf-out", Math.round(D * 0.82) + "px");
      base.setAttribute("d", d); fill.setAttribute("d", d);
      total = fill.getTotalLength(); fill.style.strokeDasharray = total + " " + total;
      /* where on the line each node sits */
      lens = pts.map(p => { let best = 0, bd = 1e9; for (let L = 0; L <= total; L += 5) { const q = fill.getPointAtLength(L), dd = (q.x - p.x) ** 2 + (q.y - p.y) ** 2; if (dd < bd) { bd = dd; best = L; } } return best; });
      for (let i = 1; i < lens.length; i++) if (lens[i] <= lens[i - 1]) lens[i] = lens[i - 1] + 1;
      update(true);
    }
    function target() {
      const hr = pf.getBoundingClientRect(), line = innerHeight * 0.62 - hr.top;
      let L;
      if (line <= pts[0].y) L = lerp(0, lens[0], clamp(line / Math.max(1, pts[0].y)));
      else if (line >= pts[pts.length - 1].y) L = lerp(lens[lens.length - 1], total, clamp((line - pts[pts.length - 1].y) / tailLen));
      else { let i = 0; while (i < pts.length - 2 && line > pts[i + 1].y) i++; L = lerp(lens[i], lens[i + 1], clamp((line - pts[i].y) / (pts[i + 1].y - pts[i].y))); }
      return { L, line };
    }
    function paint(L, line) {
      fill.style.strokeDashoffset = total - L;
      steps.forEach((s, i) => s.classList.toggle("on", line >= pts[i].y - 30));
    }
    function loop(now) {
      raf = 0; const dt = Math.max(0.001, Math.min(0.05, (now - last) / 1000 || 0.016)); last = now;
      const t = target(); tgt = t.L;
      cur += (tgt - cur) * (1 - Math.exp(-dt * 7)); if (Math.abs(tgt - cur) < 0.4) cur = tgt;
      paint(cur, t.line);
      if (cur !== tgt) raf = requestAnimationFrame(loop);
    }
    function update(snap) {
      const t = target(); tgt = t.L;
      if (reduce) { cur = total; paint(total, 1e9); return; }
      if (snap) { cur = tgt; paint(cur, t.line); return; }
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
    }
    addEventListener("scroll", () => update(false), { passive: true });
    let rz = 0; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(build, 120); });
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => requestAnimationFrame(build));
    build();
  }

  /* ---------- 5. discs fall onto the footer and pile up; the cursor pushes them ---------- */
  const flatDiscs = bk => {
    const cv = document.createElement("canvas"); cv.className = "discs"; cv.setAttribute("aria-hidden", "true"); bk.appendChild(cv);
    const ctx = cv.getContext("2d");
    const PAL = ["#c6f31e", "#33f0ff", "#f3f2ea", "#a9a9a3", "#c6f31e", "#33f0ff", "#f3f2ea"];
    let W = 0, H = 0, dpr = 1, ds = [], started = false, run = false, raf = 0, last = 0, calm = 0, t0 = 0;
    const ptr = { x: -999, y: -999, vx: 0, vy: 0, on: false };
    function size() { dpr = Math.min(2, devicePixelRatio || 1); W = bk.clientWidth; H = bk.clientHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function spawn() {
      const sc = clamp(W / 1440, 0.55, 1), n = W < 700 ? 14 : 24, sizes = [30, 40, 52, 66];
      ds = Array.from({ length: n }, (_, i) => { const r = sizes[(i * 7 + (i >> 2)) % 4] * sc; return { x: r + Math.random() * (W - 2 * r), y: -r * 2 - i * 70 * (reduce ? 0 : 1) - Math.random() * 120, vx: (Math.random() - 0.5) * 120, vy: 0, r, c: PAL[i % PAL.length], a: Math.random() * 6.28, w: 0 }; });
    }
    function step(dt) {
      let sp = 0;
      for (const d of ds) {
        d.vy += 2100 * dt; d.x += d.vx * dt; d.y += d.vy * dt;
        if (d.x < d.r) { d.x = d.r; d.vx = Math.abs(d.vx) * 0.4; } else if (d.x > W - d.r) { d.x = W - d.r; d.vx = -Math.abs(d.vx) * 0.4; }
        if (d.y > H - d.r) { d.y = H - d.r; d.vy = -Math.abs(d.vy) * 0.28; d.vx *= 0.97; if (Math.abs(d.vy) < 30) d.vy = 0; }
        if (ptr.on) { const dx = d.x - ptr.x, dy = d.y - ptr.y, m = d.r + 54, q = dx * dx + dy * dy; if (q < m * m && q > 0.01) { const l = Math.sqrt(q), nx = dx / l, ny = dy / l, f = 1 - l / m; d.vx += nx * f * 2600 * dt + ptr.vx * f * 0.35; d.vy += ny * f * 2600 * dt + ptr.vy * f * 0.35; } }
      }
      for (let it = 0; it < 3; it++) for (let i = 0; i < ds.length; i++) for (let j = i + 1; j < ds.length; j++) {
        const a = ds[i], b = ds[j], dx = b.x - a.x, dy = b.y - a.y, m = a.r + b.r, q = dx * dx + dy * dy;
        if (q >= m * m || q < 0.0001) continue;
        const l = Math.sqrt(q), nx = dx / l, ny = dy / l, o = (m - l) * 0.5, wa = b.r / (a.r + b.r), wb = a.r / (a.r + b.r);
        a.x -= nx * o * 2 * wa; a.y -= ny * o * 2 * wa; b.x += nx * o * 2 * wb; b.y += ny * o * 2 * wb;
        const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (rv < 0) { const jm = -(1 + 0.3) * rv; a.vx -= nx * jm * wa; a.vy -= ny * jm * wa; b.vx += nx * jm * wb; b.vy += ny * jm * wb; }
      }
      for (const d of ds) { d.vx *= 0.9985; sp = Math.max(sp, Math.abs(d.vx) + Math.abs(d.vy)); }
      return sp;
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (const d of ds) {
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.2832); ctx.fillStyle = d.c; ctx.fill();
        ctx.lineWidth = Math.max(2, d.r * 0.07); ctx.strokeStyle = "rgba(11,11,10,0.38)";
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.56, 0, 6.2832); ctx.stroke();
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.13, 0, 6.2832); ctx.fillStyle = "rgba(11,11,10,0.55)"; ctx.fill();
      }
    }
    function loop(now) {
      raf = 0; const dt = Math.max(0.001, Math.min(0.033, (now - last) / 1000 || 0.016)); last = now;
      const sp = step(dt / 2) + step(dt / 2); draw();
      ptr.vx *= 0.6; ptr.vy *= 0.6;
      calm = sp < 40 && now - t0 > 2500 && !ptr.on ? calm + 1 : 0;
      if (calm < 45) raf = requestAnimationFrame(loop); else run = false;
    }
    function wake() { if (!started || run) return; run = true; calm = 0; last = performance.now(); raf = requestAnimationFrame(loop); }
    function start() {
      if (started) return; started = true; size(); spawn(); t0 = performance.now();
      if (reduce) { for (let i = 0; i < 500; i++) step(1 / 60); draw(); return; }
      run = true; last = performance.now(); raf = requestAnimationFrame(loop);
    }
    new IntersectionObserver(es => { if (es[0].isIntersecting) { start(); wake(); } }, { threshold: 0.3 }).observe(bk);
    addEventListener("resize", () => { if (!started) return; size(); ds.forEach(d => { d.x = clamp(d.x, d.r, W - d.r); d.y = Math.min(d.y, H - d.r); }); if (reduce) { for (let i = 0; i < 200; i++) step(1 / 60); draw(); } else { t0 = performance.now(); wake(); } });
    if (fine && !reduce) addEventListener("pointermove", e => {
      const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, inside = x > -40 && x < r.width + 40 && y > -40 && y < r.height + 40;
      if (inside) { ptr.vx = e.movementX * 60; ptr.vy = e.movementY * 60; ptr.x = x; ptr.y = y; ptr.on = true; t0 = performance.now(); wake(); } else if (ptr.on) { ptr.on = false; }
    }, { passive: true });
  };
  /* the real thing: glossy 3D balls (js/balls3d.js, three.js) loaded only when the footer is near; flat discs if there is no WebGL or the data saver is on */
  let ballsLoad = null;
  const loadBalls = () => ballsLoad || (ballsLoad = new Promise(res => {
    if (window.SFBalls) return res(true);
    const sc = document.createElement("script"); sc.src = "js/balls3d.js?v=1797774259"; sc.onload = () => res(!!window.SFBalls); sc.onerror = () => res(false); document.head.appendChild(sc);
  }));
  $$(".bookend").forEach(bk => {
    const conn = navigator.connection || {};
    if (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || "")) return flatDiscs(bk);
    let done = false;
    const go = () => { if (done) return; done = true; loadBalls().then(ok => (ok && window.SFBalls.ok() ? (window.SFBalls.mountSky ? window.SFBalls.mountSky(bk, { reduce, fine }) : window.SFBalls.mount(bk, { reduce, fine })) : flatDiscs(bk))); };
    if (reduce || !("IntersectionObserver" in window)) return go();
    new IntersectionObserver((es, ob) => { if (es[0].isIntersecting) { ob.disconnect(); go(); } }, { rootMargin: "1400px 0px" }).observe(bk);
    /* 20 Dec: also get the balls ready a few seconds after the page has loaded, while nothing else is happening, so they fall the moment the footer arrives */
    const early = () => setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(go, { timeout: 3000 }) : go()), 3500);
    if (document.readyState === "complete") early(); else addEventListener("load", early);
  });

  /* ---------- 6. buttons: pulled towards the cursor, filled from where it enters ---------- */
  if (fine && !reduce) {
    const own = new WeakMap();
    const info = b => { let s = own.get(b); if (!s) { const el = document.createElement("i"); el.className = "btn-fill"; b.insertBefore(el, b.firstChild); s = { el, x: 0, y: 0 }; own.set(b, s); } return s; };
    document.addEventListener("pointerover", e => {
      const b = e.target.closest && e.target.closest(".btn"); if (!b || (e.relatedTarget && b.contains(e.relatedTarget))) return;
      const s = info(b), r = b.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      s.el.style.transition = "none"; s.el.style.left = x + "px"; s.el.style.top = y + "px"; s.el.style.setProperty("--k", ((2 * Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y))) / 24 + 1).toFixed(2));
      void s.el.offsetWidth; s.el.style.transition = "";
      b.classList.add("is-live", "filling");
    });
    document.addEventListener("pointermove", e => {
      const b = e.target.closest && e.target.closest(".btn"); if (!b) return;
      const s = info(b), r = b.getBoundingClientRect(), cx = r.left - s.x + r.width / 2, cy = r.top - s.y + r.height / 2;
      s.x = (e.clientX - cx) * 0.28; s.y = (e.clientY - cy) * 0.28; b.style.translate = `${s.x.toFixed(1)}px ${s.y.toFixed(1)}px`;
    });
    document.addEventListener("pointerout", e => {
      const b = e.target.closest && e.target.closest(".btn"); if (!b || (e.relatedTarget && b.contains(e.relatedTarget))) return;
      const s = info(b), r = b.getBoundingClientRect();
      s.el.style.left = (e.clientX - r.left) + "px"; s.el.style.top = (e.clientY - r.top) + "px";
      s.x = 0; s.y = 0; b.style.translate = ""; b.classList.remove("is-live", "filling");
    });
  }

  /* ---------- 7. a lime circle opens from the click, the next page closes it ---------- */
  if (!reduce) {
    const root = document.documentElement;
    const pt = document.createElement("div"); pt.id = "pt"; pt.setAttribute("aria-hidden", "true"); pt.innerHTML = '<img alt="" style="display:none">';   /* the wipe is plain now: the old mark that flashed in the middle is gone */ document.body.appendChild(pt);
    const logo = pt.firstChild, R = (x, y) => Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 8;
    const hide = () => { pt.getAnimations().forEach(a => a.cancel()); logo.getAnimations().forEach(a => a.cancel()); pt.style.visibility = "hidden"; pt.style.clipPath = ""; root.classList.remove("pt-in"); };
    let arrive = null; try { arrive = JSON.parse(sessionStorage.getItem("sf_pt") || "null"); sessionStorage.removeItem("sf_pt"); } catch (e) {}
    if (arrive && Date.now() - arrive.t < 6000) {
      const x = arrive.x, y = arrive.y, r = R(x, y);
      pt.style.visibility = "visible"; pt.style.clipPath = `circle(${r}px at ${x}px ${y}px)`; logo.style.opacity = "1"; logo.style.transform = "none";
      root.classList.remove("pt-in");
      setTimeout(() => {
        logo.animate([{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(1.15)" }], { duration: 260, fill: "forwards", easing: "ease-in" });
        const a = pt.animate([{ clipPath: `circle(${r}px at ${x}px ${y}px)` }, { clipPath: `circle(0px at ${x}px ${y}px)` }], { duration: 720, easing: "cubic-bezier(0.7, 0, 0.2, 1)", fill: "forwards" });
        a.finished.then(hide, hide);
      }, 140);
    } else root.classList.remove("pt-in");
    addEventListener("pageshow", e => { if (e.persisted) hide(); });
    document.addEventListener("click", e => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest && e.target.closest("a[href]"); if (!a || a.hasAttribute("download") || (a.target && a.target !== "_self") || a.hasAttribute("data-no-pt")) return;
      let u; try { u = new URL(a.href, location.href); } catch (er) { return; }
      if (!/^(https?:|file:)$/.test(u.protocol) || u.origin !== location.origin || u.href.split("#")[0] === location.href.split("#")[0]) return;
      e.preventDefault();
      const rc = a.getBoundingClientRect(), x = e.clientX || rc.left + rc.width / 2, y = e.clientY || rc.top + rc.height / 2, r = R(x, y);
      try { sessionStorage.setItem("sf_pt", JSON.stringify({ x, y, t: Date.now() })); } catch (er) {}
      pt.style.visibility = "visible";
      const go = () => { location.href = u.href; };
      const anim = pt.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${r}px at ${x}px ${y}px)` }], { duration: 640, easing: "cubic-bezier(0.7, 0, 0.25, 1)", fill: "forwards" });
      logo.animate([{ opacity: 0, transform: "scale(0.6)" }, { opacity: 1, transform: "scale(1)" }], { duration: 380, delay: 260, fill: "forwards", easing: "ease-out" });
      anim.finished.then(go, go); setTimeout(go, 1500);
    });
  }
})();
