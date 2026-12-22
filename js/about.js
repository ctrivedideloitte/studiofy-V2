/* About: the story page. Every word and number on it comes from js/content.js (edited at /admin); the glance numbers are SF.glance, shared with the home page.
   22 Dec: equal tiles at the top; "How we got here" runs left to right and is moved by the scroll; the words are a wall of rows in different typefaces that slide
   against each other; "Who we hire from" is gone; "Where the work sits" is one picture (hours in 2026 by industry), no tabs. */
(function () {
  const $ = (s, r = document) => r.querySelector(s), SF = window.SF || {};
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, small = () => innerWidth <= 860;
  const A = (window.SF_CONTENT && window.SF_CONTENT.about) || { story: [], words: [], traits: [], hire: [], explorer: { cuts: [] } };
  const seen = (el, fn, th) => { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { fn(); io.disconnect(); } }), { threshold: th || 0.2 }); io.observe(el); };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- at a glance: equal tiles, numbers count up ---------- */
  const gl = $("#abGlance");
  gl.innerHTML = (SF.glance || []).map((g, i) => `<div class="ab-g" style="--i:${i}"><b data-n="${esc(g[0])}">${esc(g[0])}</b><span>${esc(g[1])}</span></div>`).join("");
  seen(gl, () => {
    gl.classList.add("in"); if (reduce) return;
    gl.querySelectorAll("b").forEach((b, i) => {
      const raw = b.dataset.n, m = raw.match(/^([\d,]+)(.*)$/); if (!m) return;
      const to = +m[1].replace(/,/g, ""), tail = m[2], t0 = performance.now() + i * 70, from = to > 1900 ? to - 14 : 0;   // the year counts up from 14 years back, not from zero
      const tick = t => { const p = Math.min(1, Math.max(0, (t - t0) / 1400)), e = 1 - Math.pow(1 - p, 4); b.textContent = Math.round(from + (to - from) * e) + (p === 1 ? tail : ""); if (p < 1) requestAnimationFrame(tick); else if (window.sfSound && sfSound.pop && i < 3) sfSound.pop(i); };
      b.textContent = String(from); requestAnimationFrame(tick);
    });
  });

  /* ---------- how we got here: one line, left to right. The fold is pinned and the scroll carries the line across ---------- */
  const story = $("#abStory"), line = $("#abLine"), LG = SF.logos || {}, studios = SF.studios || [];
  line.innerHTML = A.story.map((s, i) => `<li class="ab-step"><div class="ab-node"><i></i></div><p class="ab-when">${s[0] ? esc(s[0]) : "&nbsp;"}</p><h3>${esc(s[1])}</h3><p>${esc(s[2])}</p>${s[3] ? `<ul class="ab-studios" aria-label="The seven studios">${studios.map((st, k) => `<li style="--k:${k}">${LG[st.slug] ? `<img src="${LG[st.slug].replace("-k.png", ".png")}" alt="" loading="lazy" decoding="async">` : "<i></i>"}<span>${esc(st.name)}</span></li>`).join("")}</ul>` : ""}</li>`).join("");
  const steps = [...line.children]; let extra = 0;
  const sizeStory = () => { if (reduce || small()) { story.style.height = ""; line.style.transform = ""; steps.forEach(s => s.classList.add("on")); line.style.setProperty("--fill", 1); return; }
    extra = Math.max(0, line.scrollWidth - line.parentElement.clientWidth); story.style.height = (innerHeight + extra) + "px"; onStory(); };
  const onStory = () => { if (reduce || small()) return; const r = story.getBoundingClientRect(), p = extra ? clamp(-r.top / extra, 0, 1) : 1;
    line.style.transform = `translate3d(${(-p * extra).toFixed(1)}px,0,0)`; const ref = innerWidth * 0.62;
    let lastOn = 0; steps.forEach((s, i) => { const on = s.getBoundingClientRect().left < ref; s.classList.toggle("on", on); if (on) lastOn = i; });
    const a = steps[lastOn], f = (a.offsetLeft + 9) / Math.max(1, line.scrollWidth); line.style.setProperty("--fill", f.toFixed(4)); };
  addEventListener("scroll", onStory, { passive: true }); addEventListener("resize", sizeStory); sizeStory(); addEventListener("load", sizeStory);

  /* ---------- the word wall: rows in different typefaces that slide against each other as the page scrolls. Fixed-seed shuffle, so it is the same on every visit ---------- */
  let seed = 2013;
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const words = A.words.map(w => ({ key: w[0] === "*", t: w.replace(/^\*/, "") }));
  for (let i = words.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [words[i], words[j]] = [words[j], words[i]]; }
  const FACES = ["sans", "serif", "mono", "wide", "soft", "line"], wall = $("#abWords"), wfold = $("#abWordFold");
  const rowsW = FACES.map(() => []); words.forEach((w, i) => rowsW[i % FACES.length].push(w));
  wall.innerHTML = rowsW.map((r, i) => `<li class="ab-wr f-${FACES[i]}"><div class="ab-wt">${r.map(w => `<span${w.key ? ' class="k"' : ""}>${esc(w.t)}</span>`).join("")}</div></li>`).join("");
  const tracks = [...wall.querySelectorAll(".ab-wt")];
  const onWords = () => { if (reduce || small()) return; const r = wfold.getBoundingClientRect(), span = Math.max(1, r.height - innerHeight), p = clamp(-r.top / span, 0, 1), vw = wall.clientWidth;
    tracks.forEach((t, i) => { const over = Math.max(0, t.scrollWidth - vw), x = i % 2 ? -(1 - p) * over : -p * over; t.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`; }); };
  addEventListener("scroll", onWords, { passive: true }); addEventListener("resize", onWords); onWords(); addEventListener("load", onWords); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { onWords(); sizeStory(); });

  /* ---------- what defines us ---------- */
  $("#abTraits").innerHTML = A.traits.map((t, i) => `<li data-reveal style="--d:${i}"><i>${String(i + 1).padStart(2, "0")}</i><h3>${esc(t[0])}</h3><p>${esc(t[1])}</p></li>`).join("");
  document.querySelectorAll("#abTraits [data-reveal]").forEach(el => seen(el, () => el.classList.add("in"), 0.1));

  /* ---------- where the work sits: one picture. Circles sized by hours, the same buckets ranked beside them. No tabs ---------- */
  const E = A.explorer, cut = (E.cuts || []).find(c => c.total) || (E.cuts || [])[0], svg = $("#abBubbles"), legend = $("#abLegend"), NS = "http://www.w3.org/2000/svg";
  const sv = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
  function enclose(cs) {
    let cx = 0, cy = 0, W = 0; cs.forEach(c => { const w = c.r * c.r; cx += c.x * w; cy += c.y * w; W += w; }); cx /= W; cy /= W;
    for (let it = 0; it < 240; it++) { let far = null, fd = -1; cs.forEach(c => { const d = Math.hypot(c.x - cx, c.y - cy) + c.r; if (d > fd) { fd = d; far = c; } }); const dx = far.x - cx, dy = far.y - cy, dd = Math.hypot(dx, dy) || 1; cx += (far.x + dx / dd * far.r - cx) / (it + 3); cy += (far.y + dy / dd * far.r - cy) / (it + 3); }
    let R = 0; cs.forEach(c => R = Math.max(R, Math.hypot(c.x - cx, c.y - cy) + c.r)); cs.forEach(c => { c.x -= cx; c.y -= cy; }); return R;
  }
  function pack(items, pad) {
    const arr = [...items].sort((a, b) => b.r - a.r), placed = [];
    arr.forEach((c, k) => {
      if (k === 0) { c.x = 0; c.y = 0; placed.push(c); return; }
      if (k === 1) { c.x = placed[0].r + c.r + pad; c.y = 0; placed.push(c); return; }
      let W = 0, gx = 0, gy = 0; placed.forEach(p => { const w = p.r * p.r; gx += p.x * w; gy += p.y * w; W += w; }); gx /= W; gy /= W;
      let best = null;
      for (let i = 0; i < placed.length; i++) for (let j = i + 1; j < placed.length; j++) {
        const a = placed[i], b = placed[j], ra = a.r + c.r + pad, rb = b.r + c.r + pad, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (!d || d > ra + rb || d < Math.abs(ra - rb)) continue;
        const aa = (ra * ra - rb * rb + d * d) / (2 * d), hh = Math.sqrt(Math.max(0, ra * ra - aa * aa)), mx = a.x + aa * dx / d, my = a.y + aa * dy / d;
        [1, -1].forEach(s => { const x = mx - s * hh * dy / d, y = my + s * hh * dx / d; if (placed.every(p => Math.hypot(p.x - x, p.y - y) >= p.r + c.r + pad - 0.01)) { const sc = Math.hypot(x - gx, y - gy); if (!best || sc < best.sc) best = { x, y, sc }; } });
      }
      if (!best) best = { x: placed.reduce((m, p) => Math.max(m, p.x + p.r), 0) + c.r + pad, y: 0 };
      c.x = best.x; c.y = best.y; placed.push(c);
    });
    return enclose(arr);
  }
  if (cut) {
    const fmt = n => n.toLocaleString("en-US"), tot = cut.total || cut.nodes.reduce((a, x) => a + x[1], 0), pc = n => { const v = n / tot * 100; return (v < 1 ? v.toFixed(1) : Math.round(v)) + "%"; };
    const nodes = cut.nodes.map(x => ({ name: x[0], count: x[1], r: Math.sqrt(x[1]) })).sort((a, b) => b.count - a.count);
    $("#abTotal").innerHTML = `<b>${fmt(tot)}</b><span>${esc(cut.noun || "")}</span>`;
    $("#abSrc").textContent = cut.source || E.source || "";
    const s = 47 / pack(nodes, 1.2), g = sv("g", { transform: "translate(50 50)" }); svg.append(g);
    const pick = k => { nodes.forEach((n, i) => { n.el.classList.toggle("sel", i === k); n.row.classList.toggle("sel", i === k); }); svg.classList.toggle("has-sel", k >= 0); };
    nodes.forEach((n, i) => {
      const r = n.r * s, gr = sv("g", { class: "ab-b t" + Math.min(i, 3) }), c = sv("circle", { cx: n.x * s, cy: n.y * s, r }); gr.append(c); c.style.transformOrigin = `${n.x * s}px ${n.y * s}px`; gr.style.setProperty("--i", i);
      if (r >= 3.2) { const t = sv("text", { x: n.x * s, y: n.y * s }); t.textContent = pc(n.count); t.style.fontSize = clamp(r * 0.5, 2.2, 7) + "px"; gr.append(t); }
      n.el = gr; g.append(gr);
      const row = document.createElement("li"); row.className = "t" + Math.min(i, 3); row.style.setProperty("--w", (n.count / nodes[0].count * 100).toFixed(1) + "%"); row.style.setProperty("--i", i);
      row.innerHTML = `<span class="nm">${esc(n.name)}</span><span class="pc">${pc(n.count)}</span><span class="hr">${fmt(n.count)}</span><i></i>`; n.row = row; legend.append(row);
      [gr, row].forEach(el => { el.addEventListener("mouseenter", () => pick(i)); el.addEventListener("mouseleave", () => pick(-1)); });
    });
    seen($("#abWork"), () => $("#abWork").classList.add("in"), 0.25);
  }
})();
