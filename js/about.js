/* About: the story page. Every word and number on it is in A below (the glance numbers are SF.glance, shared with the home page).
   Content comes from the content prototype of 16 Dec 2026; its sources are noted next to each block. */
(function () {
  const $ = (s, r = document) => r.querySelector(s), SF = window.SF || {};
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const A = (window.SF_CONTENT && window.SF_CONTENT.about) || { story: [], words: [], traits: [], hire: [], explorer: { cuts: [] } };   // every word of this page is edited at /admin (js/content.js)
  const seen = (el, fn, th) => { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { fn(); io.disconnect(); } }), { threshold: th || 0.2 }); io.observe(el); };

  /* ---------- at a glance: tiles rise in, numbers count up ---------- */
  const gl = $("#abGlance");
  gl.innerHTML = (SF.glance || []).map((g, i) => `<div class="ab-g ${g[2]}" style="--i:${i}"><b data-n="${esc(g[0])}">${esc(g[0])}</b><span>${esc(g[1])}</span></div>`).join("");
  seen(gl, () => {
    gl.classList.add("in"); if (reduce) return;
    gl.querySelectorAll("b").forEach((b, i) => {
      const raw = b.dataset.n, m = raw.match(/^([\d,]+)(.*)$/); if (!m) return;
      const to = +m[1].replace(/,/g, ""), tail = m[2], t0 = performance.now() + i * 70, from = to > 1900 ? to - 14 : 0;   // the year counts up from 14 years back, not from zero
      const tick = t => { const p = Math.min(1, Math.max(0, (t - t0) / 1400)), e = 1 - Math.pow(1 - p, 4); b.textContent = Math.round(from + (to - from) * e) + (p === 1 ? tail : ""); if (p < 1) requestAnimationFrame(tick); else if (window.sfSound && sfSound.pop && i < 3) sfSound.pop(i); };
      b.textContent = String(from); requestAnimationFrame(tick);
    });
  });

  /* ---------- how we got here ---------- */
  const line = $("#abLine"), LG = SF.logos || {}, studios = SF.studios || [], n = A.story.length;
  line.innerHTML = A.story.map((s, i) => `<li class="ab-step"><div class="ab-node"><i style="--d:${Math.round(14 + 30 * i / (n - 1))}px"></i></div><div>${s[0] ? `<p class="ab-when">${esc(s[0])}</p>` : ""}<h3>${esc(s[1])}</h3><p>${esc(s[2])}</p>${s[3] ? `<ul class="ab-studios" aria-label="The seven studios">${studios.map((st, k) => `<li style="--k:${k}">${LG[st.slug] ? `<img src="${LG[st.slug].replace("-k.png", ".png")}" alt="" loading="lazy" decoding="async">` : "<i></i>"}<span>${esc(st.name)}</span></li>`).join("")}</ul>` : ""}</div></li>`).join("");
  const steps = [...line.children];
  const onLine = () => {
    const r = line.getBoundingClientRect(), ref = innerHeight * 0.62;
    line.style.setProperty("--fill", Math.max(0, Math.min(1, (ref - r.top) / Math.max(1, r.height - 40))).toFixed(4));
    steps.forEach(s => s.classList.toggle("on", s.getBoundingClientRect().top < ref));
  };
  if (reduce) { steps.forEach(s => s.classList.add("on")); line.style.setProperty("--fill", 1); } else { addEventListener("scroll", onLine, { passive: true }); addEventListener("resize", onLine); onLine(); }

  /* ---------- the word wall: a fixed-seed scramble, so it looks the same on every visit ---------- */
  let seed = 2013;
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const range = (a, b) => a + rnd() * (b - a), words = A.words.map(w => ({ key: w[0] === "*", t: w.replace(/^\*/, "") }));
  for (let i = words.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [words[i], words[j]] = [words[j], words[i]]; }
  const fills = ["l", "c", "p", "o"]; let fi = 0;
  $("#abWords").innerHTML = words.map(w => {
    let size, weight, cls = "";
    if (w.key) { size = range(38, 58); weight = 700; cls = "f " + fills[fi++ % fills.length]; }
    else { const roll = rnd(); size = roll < 0.36 ? range(15, 21) : roll < 0.82 ? range(23, 35) : range(38, 52); weight = [300, 300, 400, 500][Math.floor(rnd() * 4)]; cls = size > 44 && rnd() < 0.5 ? "out" : size < 22 && rnd() < 0.5 ? "up" : rnd() < 0.22 ? "it" : ""; }
    if (/\s/.test(w.t)) size = Math.min(size, 38);
    const st = [`--s:${Math.round(size)}`, `--w:${weight}`, `--y:${Math.round(range(-5, 7))}px`];
    if (rnd() < 0.4) st.push(`--r:${range(-(w.key ? 3.5 : 6.5), w.key ? 3.5 : 6.5).toFixed(1)}deg`);
    if (rnd() < 0.3) st.push(`--ml:${Math.round(range(8, 56))}px`);
    return `<li class="${cls}" style="${st.join(";")}">${esc(w.t)}</li>`;
  }).join("");

  /* ---------- what defines us ---------- */
  $("#abTraits").innerHTML = A.traits.map((t, i) => `<li data-reveal style="--d:${i % 3}"><h3>${esc(t[0])}</h3><p>${esc(t[1])}</p></li>`).join("");
  $("#abHire").innerHTML = A.hire.map((x, i) => `<li data-reveal style="--d:${i}">${esc(x)}</li>`).join("");
  document.querySelectorAll("#abTraits [data-reveal], #abHire [data-reveal]").forEach(el => seen(el, () => el.classList.add("in"), 0.1));

  /* ---------- where the work sits: packed circles, no library ---------- */
  const E = A.explorer, seg = $("#abSeg"), svg = $("#abBubbles"), legend = $("#abLegend"), read = $("#abRead"), NS = "http://www.w3.org/2000/svg";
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
  let cutIdx = 0, flat = [];
  const fmt = n => n.toLocaleString("en-IN").length > 6 ? n.toLocaleString("en-US") : n.toLocaleString("en-US"), short = n => n >= 1000 ? Math.round(n / 1000) + "K" : String(n);
  function select(nd) {
    flat.forEach(m => { m.el.classList.toggle("sel", m === nd); m.el.classList.toggle("kin", !!(nd.kids && m.parent === nd)); m.row.classList.toggle("sel", m === nd); });
    const more = nd.parent ? ` Part of ${nd.parent.name} (${nd.parent.count}).` : nd.kids ? ` Holds ${nd.kids.length} smaller ${nd.kids.length === 1 ? "bucket" : "buckets"}.` : "";
    const cut = E.cuts[cutIdx], tot = cut.total || E.total;
    read.innerHTML = `<b>${esc(nd.name)}</b> · ${fmt(nd.count)} of ${fmt(tot)} ${cut.noun || "proposals"}${cut.total ? ` (${Math.round(nd.count / tot * 100)}%)` : ""}.${esc(more)}`;
  }
  function draw() {
    const cut = E.cuts[cutIdx]; svg.replaceChildren(); legend.replaceChildren(); flat = [];
    const top = cut.nodes.map(x => { const nd = { name: x[0], count: x[1] }; if (x[2]) { nd.kids = x[2].map(c => ({ name: c[0], count: c[1], parent: nd, r: Math.sqrt(c[1]) })); nd.r = pack(nd.kids, 1.5) + 1.3; } else nd.r = Math.sqrt(x[1]); return nd; });
    const s = 47 / pack(top, 2.2), g = sv("g", { transform: "translate(50 50)" }); svg.append(g);
    const mk = (nd, x, y, cls, i) => {
      const r = nd.r * s, gr = sv("g", { class: "ab-b " + cls }), c = sv("circle", { cx: x * s, cy: y * s, r }); gr.append(c);
      if (!reduce) c.animate([{ transform: "scale(0)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 700, delay: i * 28, easing: "cubic-bezier(0.3,1.5,0.4,1)", fill: "backwards" }), c.style.transformOrigin = `${x * s}px ${y * s}px`;
      if (cls !== "parent" && r >= 1.4) { const t = sv("text", { x: x * s, y: y * s }); t.textContent = short(nd.count); t.style.fontSize = Math.max(1.8, Math.min(r * 0.62, 6)) + "px"; gr.append(t); }
      nd.el = gr; flat.push(nd); gr.addEventListener("click", () => select(nd)); gr.addEventListener("mouseenter", () => select(nd)); return gr;
    };
    let i = 0;
    top.forEach(nd => { g.append(mk(nd, nd.x, nd.y, nd.kids ? "parent" : "flat", i++)); if (nd.kids) nd.kids.forEach(c => g.append(mk(c, nd.x + c.x, nd.y + c.y, "child", i++))); });
    const row = (nd, cls) => { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.innerHTML = `<span>${esc(nd.name)}</span><span class="n">${fmt(nd.count)}</span>`; nd.row = b; b.addEventListener("click", () => select(nd)); b.addEventListener("mouseenter", () => select(nd)); legend.append(b); };
    const sorted = [...top].sort((a, b) => b.count - a.count);
    sorted.forEach(nd => { row(nd, "p"); if (nd.kids) [...nd.kids].sort((a, b) => b.count - a.count).forEach(c => row(c, "c")); });
    $("#abSrc").textContent = (cut.note ? cut.note + " " : "") + (cut.source || E.source);
    select(sorted[0]);
  }
  E.cuts.forEach((c, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = c.label; b.setAttribute("aria-pressed", String(i === 0)); b.addEventListener("click", () => { cutIdx = i; [...seg.children].forEach((x, j) => x.setAttribute("aria-pressed", String(j === i))); draw(); }); seg.append(b); });
  draw();
})();
