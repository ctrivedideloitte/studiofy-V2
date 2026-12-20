/* The team (home): a wall of portraits that tells a short story as you scroll, then turns into a canvas you can explore.
     1. THE WALL     "People." sits in the middle of a scatter of black-and-white portraits (they lean a little towards the pointer).
     2. THE MERGE    scroll: the portraits drift in to the middle and pile up.
     3. THE NUMBER   the pile melts away and "250+ designers." counts up.
     4. THE ZOOM     the camera dives into the 0 of the number and comes out in an endless wall of people.
     5. THE CANVAS   a grid of same-size portraits, in straight rows and columns, repeating forever. Drag it any way (or move to an edge, or leave it: it drifts). Hover a portrait: it turns to colour and names the craft.
   LOCATION: one pill fixed at the bottom of the canvas (after andreas.vision/play) with the seven studios from SF.studios. Pick one and the canvas becomes only that studio's
   people (the same endless, draggable grid); pick it again for everyone. PLACEHOLDER: which person sits in which city is dealt out at random, in
   proportion to each studio's headcount (SF.studios[].count), and the few faces of a city repeat across the grid.
   Scrolling back up runs it all backwards. The runway is short on purpose (see CSS), and the wheel is never taken from the page.
   PLACEHOLDERS: the portraits are the eight stand-in photos (assets/people/leader-N.jpg) plus four team photos (assets/photos/who-N, ritual-1),
   each cropped and mirrored several ways so the wall is not one face seventy times. All cards are the same size, and the explore canvas is a strict grid. Crafts are the eight capabilities, dealt out at random.
   Replace both from SF.team when it exists. Earlier versions: js/teamwall-v1.js (bubbles), js/teamwall-v2.js (dots). */
/* 16 Dec: the row of city buttons is replaced by a two-way switch, Mix / Sort (after andreas.vision/play). Mix is the endless wall; Sort pulls everyone
   into seven columns, one per studio, under that studio's logo. Each photo carries the person's name on the photo itself (STAND-IN NAMES until SF.team exists).
   Pune's people carry a piece of the Wada pattern (squares and quarter-circles in Wada's four colours, taken from the Wada logo); the other studios get theirs
   when their identities arrive. */
(function () {
  const host = document.getElementById("teamWall");
  if (!host) return;
  const sec = host.closest(".tw-sec");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = matchMedia("(hover: none)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ss = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const wrap = (v, size) => ((v % size) + size) % size;
  let seed = 2026;
  const rnd = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  const caps = ((window.SF && SF.capabilities) || []).map(c => c[0]);
  const CRAFTS = caps.length ? caps : ["Research & Strategy", "Experience design", "Visual & brand", "Design systems"];

  /* the cards, all the same size: 48 portraits (8 photos x 6 crops) and 24 team-photo crops (4 photos x 6 crops) */
  const PORTRAITS = [1, 2, 3, 4, 5, 6, 7, 8].map(n => `assets/people/leader-${n}.jpg`);
  const GROUPS = ["assets/photos/who-1.jpg", "assets/photos/who-2.jpg", "assets/photos/who-3.jpg", "assets/photos/ritual-1.jpg"];
  const PCROP = [{ s: 1, ox: 50, oy: 18, f: 1 }, { s: 1.75, ox: 50, oy: 22, f: 1 }, { s: 1, ox: 50, oy: 18, f: -1 }, { s: 1.75, ox: 50, oy: 26, f: -1 }, { s: 1.35, ox: 50, oy: 20, f: 1 }, { s: 1.35, ox: 50, oy: 24, f: -1 }];
  const GCROP = [{ s: 1, ox: 14, oy: 50, f: 1 }, { s: 1, ox: 50, oy: 50, f: 1 }, { s: 1, ox: 86, oy: 50, f: 1 }, { s: 1.5, ox: 30, oy: 55, f: 1 }, { s: 1.5, ox: 70, oy: 55, f: -1 }, { s: 1.4, ox: 50, oy: 40, f: -1 }];
  const specs = [];
  PORTRAITS.forEach(src => PCROP.forEach(c => specs.push({ src, c })));
  GROUPS.forEach(src => GCROP.forEach(c => specs.push({ src, c })));
  for (let i = specs.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [specs[i], specs[j]] = [specs[j], specs[i]]; }
  const N = specs.length, COLS = 9, ROWS = 8;                                  // 72 seats on the wall
  const seatOrder = Array.from({ length: N }, (_, i) => i);
  for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [seatOrder[i], seatOrder[j]] = [seatOrder[j], seatOrder[i]]; }
  /* shuffle the seats until the same photo is never close to itself on the wall (the wall wraps, so distances do too) */
  const sameNear = () => {
    let cost = 0;
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      if (specs[i].src !== specs[j].src) continue;
      const a = seatOrder[i], b = seatOrder[j];
      let dc = Math.abs((a % COLS) - (b % COLS)), dr = Math.abs(Math.floor(a / COLS) - Math.floor(b / COLS));
      dc = Math.min(dc, COLS - dc); dr = Math.min(dr, ROWS - dr);
      const d = Math.hypot(dc, dr); if (d < 3.2) cost += 3.2 - d;
    }
    return cost;
  };
  for (let k = 0, c = sameNear(); k < 900 && c > 0; k++) {
    const i = Math.floor(rnd() * N), j = Math.floor(rnd() * N); if (i === j) continue;
    [seatOrder[i], seatOrder[j]] = [seatOrder[j], seatOrder[i]];
    const c2 = sameNear(); if (c2 <= c) c = c2; else [seatOrder[i], seatOrder[j]] = [seatOrder[j], seatOrder[i]];
  }

  const hintText = "";   // 20 Dec: no hint lines on the wall
  /* stand-in names: replace from SF.team ([{ name, studio, photo }]) when the roster arrives */
  const FIRST = ["Aarav", "Diya", "Kabir", "Meera", "Rohan", "Ananya", "Vikram", "Ishita", "Arjun", "Sneha", "Nikhil", "Pooja", "Rahul", "Tanvi", "Siddharth", "Kavya", "Aditya", "Neha", "Karan", "Riya", "Manish", "Shreya", "Varun", "Aisha"];
  const LAST = ["Kulkarni", "Sharma", "Iyer", "Deshmukh", "Reddy", "Banerjee", "Nair", "Mehta", "Joshi", "Rao", "Kapoor", "Pillai"];
  const standIn = i => FIRST[i % FIRST.length] + " " + LAST[(i * 5 + Math.floor(i / FIRST.length) * 3) % LAST.length];
  /* the designer count comes from the numbers edited at /admin ("247", or "250+") */
  const DES = (() => { const st = ((window.SF && SF.stats) || []).find(x => /designer/i.test(x[1])); const v = st ? String(st[0]) : "250+"; return { n: parseInt(v.replace(/\D/g, ""), 10) || 250, plus: v.includes("+") }; })();
  /* the real roster, edited at /admin ("Designers"): [{ name, studio, photo }]. The wall has 72 seats; with a longer roster each visit shows a different 72. */
  const ALL = ((window.SF_CONTENT && SF_CONTENT.team) || []).filter(p => p && p.name && p.name.trim());
  /* only people with their own photo go on the wall (a stand-in face must never carry a real name); if there are too few photos, everyone is used */
  const WITH = ALL.filter(p => p.photo && p.photo.trim()), ROSTER = WITH.length >= 24 ? WITH : ALL;
  const PICK = (() => { const ix = ROSTER.map((_, i) => i); if (ix.length > N) for (let i = ix.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ix[i], ix[j]] = [ix[j], ix[i]]; } return ix; })();
  const who = i => ROSTER.length ? ROSTER[PICK[i % PICK.length]] : null;
  const nameOf = i => { const w = who(i); return w ? w.name.replace(/[<>&]/g, "") : standIn(i); };
  /* the Wada pattern, drawn from the Wada logo: squares and quarter-circles in its four colours. Two cuts of it: a 2 x 2 block and a strip of five. */
  const WC = { o: "#E07E27", l: "#BFCE1C", t: "#84C9C6", n: "#272A5A" };
  const tile = (k, c, x, y) => { const f = ` fill="${WC[c]}"`; return k === "s" ? `<rect x="${x}" y="${y}" width="1" height="1"${f}/>` : k === "a" ? `<path d="M${x + 1} ${y + 1}V${y}A1 1 0 0 0 ${x} ${y + 1}Z"${f}/>` : k === "b" ? `<path d="M${x} ${y + 1}V${y}A1 1 0 0 1 ${x + 1} ${y + 1}Z"${f}/>` : k === "c" ? `<path d="M${x} ${y}H${x + 1}A1 1 0 0 1 ${x} ${y + 1}Z"${f}/>` : `<path d="M${x + 1} ${y}H${x}A1 1 0 0 0 ${x + 1} ${y + 1}Z"${f}/>`; };
  const WADA = [
    `<svg class="tw-pat p-a" viewBox="0 0 2.1 2.1" aria-hidden="true">${tile("s", "o", 0, 0)}${tile("b", "n", 1.1, 0)}${tile("c", "t", 0, 1.1)}${tile("s", "l", 1.1, 1.1)}</svg>`,
    `<svg class="tw-pat p-b" viewBox="0 0 5.4 1" aria-hidden="true">${tile("s", "o", 0, 0)}${tile("s", "l", 1.1, 0)}${tile("a", "t", 2.2, 0)}${tile("b", "n", 3.3, 0)}${tile("c", "l", 4.4, 0)}</svg>`
  ];
  host.innerHTML = `
    <div class="tw-field" aria-hidden="true"></div>
    <h2 class="tw-title"><span>People<i class="tw-dot">.</i></span></h2>
    <div class="tw-num" aria-hidden="true"><div class="tw-n"><b>0</b><b>0</b><b>0</b>${DES.plus ? "<i>+</i>" : ""}</div><div class="tw-d">designers<i class="tw-dot">.</i></div></div>
    <h2 class="tw-head" aria-hidden="true">250+ designers<i class="tw-dot">.</i></h2>
    <div class="tw-grps" aria-hidden="true"></div>
    <div class="tw-rows" aria-label="Everyone, studio by studio"></div>
    <div class="tw-bar"><div class="tw-switch" role="group" aria-label="How the wall is arranged"><i class="tw-thumb" aria-hidden="true"></i><button type="button" data-m="mix" aria-pressed="true">Mix</button><button type="button" data-m="sort" aria-pressed="false">Sort</button></div></div>
    <p class="tw-cue" aria-hidden="true">Scroll to meet them</p>
    <p class="tw-hint" aria-hidden="true">${hintText}</p>
    <p class="tw-sr">250+ designers. A wall of portraits you can explore.</p>`;
  const field = host.querySelector(".tw-field"), title = host.querySelector(".tw-title"), num = host.querySelector(".tw-num");
  const digits = [...num.querySelectorAll(".tw-n b")], zero = digits[2], head = host.querySelector(".tw-head"), cue = host.querySelector(".tw-cue"), hint = host.querySelector(".tw-hint"), filt = host.querySelector(".tw-bar"), grpBox = host.querySelector(".tw-grps"), sw = host.querySelector(".tw-switch");

  const cards = specs.map((sp, i) => {
    const el = document.createElement("div");
    el.className = "tw-card";
    const craft = CRAFTS[Math.floor(rnd() * CRAFTS.length)];
    const own = who(i) && who(i).photo ? who(i).photo.trim() : "", ph = own ? (own.includes("/") ? own : "assets/team/" + own) : "";
    el.innerHTML = ph ? `<div class="tw-ph"><img src="${ph.replace(/"/g, "")}" alt="" loading="lazy" decoding="async" style="object-fit:cover"></div><span class="tw-lab">${nameOf(i)}</span>` : `<div class="tw-ph"><img src="${sp.src}" alt="" loading="lazy" decoding="async" style="object-position:${sp.c.ox}% ${sp.c.oy}%;transform:scale(${sp.c.f * sp.c.s},${sp.c.s});transform-origin:${sp.c.ox}% ${sp.c.oy}%"></div><span class="tw-lab">${nameOf(i)}</span>`;
    field.append(el);
    const seat = seatOrder[i], col = seat % COLS, row = Math.floor(seat / COLS);
    return {
      el, craft, i, col, row, jx: (rnd() - 0.5) * 0.42, jy: (rnd() - 0.5) * 0.42, depth: 1, z: Math.floor(rnd() * 20), rot: (rnd() - 0.5) * 7,
      pile: [(rnd() - 0.5) * 0.09, (rnd() - 0.5) * 0.09], prot: (rnd() - 0.5) * 20, lag: rnd() * 0.1, para: 4 + rnd() * 22,
      w: 0, h: 0, x: 0, y: 0, intro: true, vis: true, city: 0
    };
  });

  /* the studios: every card is dealt a city, in proportion to each studio's headcount (placeholder) */
  const studios = ((window.SF && SF.studios) || []).map(s => ({ name: s.name, slug: s.slug, city: s.city, count: s.count || 1 }));
  if (!studios.length) ["Mumbai", "Pune", "Hyderabad", "Bengaluru"].forEach(n => studios.push({ name: n, count: 1 }));
  {
    const tot = studios.reduce((a, c) => a + c.count, 0), q = studios.map(c => c.count / tot * N), n0 = q.map(Math.floor);
    let left = N - n0.reduce((a, c) => a + c, 0);
    q.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left-- > 0) n0[i]++; });
    const pool = []; n0.forEach((n, i) => { for (let k = 0; k < n; k++) pool.push(i); });
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    cards.forEach((c, i) => { const w = who(i), k = w ? studios.findIndex(st => st.slug === w.studio || st.name === w.studio) : -1; c.city = k >= 0 ? k : pool[i]; });
  }
  /* Pune's people wear the Wada pattern */
  /* the back of every card: hover (or tap) turns the photo over to show the person's studio */
  /* one colour per studio on the back (Pune is the Wada green); [colour, 1 = light colour so the logo and text go black] */
  const TONES = { pune: ["#1f6b45", 0], mumbai: ["#d9482b", 0], hyderabad: ["#5b3a9e", 0], bengaluru: ["#e8b923", 1], chennai: ["#0f5e9c", 0], kolkata: ["#a51d36", 0], gurugram: ["#127a73", 0] };
  { const LGB = (window.SF && SF.logos) || {};
    cards.forEach(c => {
      const st = studios[c.city] || {}, tone = TONES[st.slug] || ["#1c1c1a", 0], logo = LGB[st.slug] ? (tone[1] ? LGB[st.slug] : LGB[st.slug].replace("-k.png", ".png")) : "";
      c.el.insertAdjacentHTML("beforeend", `<div class="tw-back${tone[1] ? " is-light" : ""}" style="background:${tone[0]}" aria-hidden="true">${logo ? `<img src="${logo}" alt="" loading="lazy" decoding="async">` : ""}<p><b>${nameOf(c.i)}</b><span>${st.name || ""}</span></p></div>`);
      if (coarse) c.el.addEventListener("click", () => { const on = !c.el.classList.contains("flip"); cards.forEach(o => o.el.classList.remove("flip")); c.el.classList.toggle("flip", on); });
    }); }
  /* Mix / Sort. Sorted, every card flies to its studio's column; the wall stops drifting and cannot be dragged until it is mixed again. */
  const LG = (window.SF && SF.logos) || {};
  const groups = studios.map((st, i) => {
    const el = document.createElement("div"); el.className = "tw-grp";
    const logo = LG[st.slug] ? LG[st.slug].replace("-k.png", ".png") : "";
    el.innerHTML = (logo ? `<img src="${logo}" alt="" loading="lazy" decoding="async">` : "") + `<span>${st.name}</span>`;
    grpBox.append(el);
    return { el, list: cards.filter(c => c.city === i) };
  });
  let sorted = false, sm = 0;
  const sbtns = [...sw.querySelectorAll("button")];
  sbtns.forEach(b => b.addEventListener("click", () => {
    const v = b.dataset.m === "sort"; if (v === sorted) return;
    sorted = v; sbtns.forEach(x => x.setAttribute("aria-pressed", String(x === b))); sw.classList.toggle("is-sort", v);
    host.classList.toggle("is-rows", v); if (v) rowsIn();
    vx = vy = 0; if (window.sfSound && sfSound.flip) sfSound.flip();
    if (reduce) sm = v ? 1 : 0;
    kick();
  }));
  /* Sort (after andreas.vision/play): everyone with a photo, in one line per studio, studio by studio. Each line scrolls sideways
     (drag it, or swipe the trackpad). Built from the roster, so it grows by itself with more people or more studios. */
  const rowsBox = host.querySelector(".tw-rows");
  { const LGR = (window.SF && SF.logos) || {}, esc = t => String(t).replace(/[<>&"]/g, "");
    const byStudio = studios.map(st => ({ st, ppl: WITH.filter(p => p.studio === st.slug || p.studio === st.name) }));
    const extra = WITH.filter(p => !studios.some(st => p.studio === st.slug || p.studio === st.name));
    if (extra.length) byStudio.push({ st: { name: "More", slug: "" }, ppl: extra });
    rowsBox.innerHTML = byStudio.filter(r => r.ppl.length).map(r => {
      const tone = TONES[r.st.slug] || ["#1c1c1a", 0], lg = LGR[r.st.slug] ? LGR[r.st.slug].replace("-k.png", ".png") : "";
      return `<section class="tw-row"><div class="tw-row-h"><span class="tw-row-sw" style="background:${tone[0]}"></span><span class="tw-row-t">${lg ? `<img src="${lg}" alt="" loading="lazy">` : ""}<span><b>${esc(r.st.city || r.st.name)}</b> <i>${r.ppl.length}</i></span></span></div>
        <div class="tw-row-s">${r.ppl.map(pp => { const ph = pp.photo.includes("/") ? pp.photo : "assets/team/" + pp.photo; return `<figure class="tw-rc"><img src="${esc(ph)}" alt="" loading="lazy" decoding="async"><figcaption>${esc(pp.name)}</figcaption></figure>`; }).join("")}</div></section>`;
    }).join("");
    rowsBox.querySelectorAll(".tw-row-s").forEach(rw => {   // drag a line sideways
      let sx = 0, sl = 0, on = false;
      rw.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") return; on = true; sx = e.clientX; sl = rw.scrollLeft; rw.setPointerCapture(e.pointerId); rw.classList.add("drag"); });
      rw.addEventListener("pointermove", e => { if (on) rw.scrollLeft = sl - (e.clientX - sx); });
      const up = () => { on = false; rw.classList.remove("drag"); }; rw.addEventListener("pointerup", up); rw.addEventListener("pointercancel", up);
    });
  }
  function rowsIn() {   // each line slides in from the right, one after another, its photos settling in sequence
    rowsBox.querySelectorAll(".tw-row").forEach((r, ri) => r.querySelectorAll(".tw-rc").forEach((c, j) => { c.style.transitionDelay = `${ri * 70 + Math.min(j, 24) * 16}ms`; }));
  }
  cards.forEach(c => { c.el.style.zIndex = String(10 + c.z); });

  /* sizes, recomputed on resize */
  let W = 0, H = 0, WW = 0, WH = 0, ox = 0, oy = 0, GC = 0, GR = 0, CW = 0, gridKey = "", gridOf = [];
  /* the canvas is a real grid: same-size cards in straight rows and columns with an even gap, repeating forever.
     The grid is one of 12x6, 9x8, 8x9 or 6x12 (72 cards), whichever covers the screen with the smallest cards, so it never shows a hole when panned. */
  const GAP = 0.12;
  function buildGrid() {
    const key = GC + "x" + GR;
    if (key === gridKey) return; gridKey = key;
    let sd = 77; const r2 = () => { sd |= 0; sd = (sd + 0x6D2B79F5) | 0; let t = Math.imul(sd ^ (sd >>> 15), 1 | sd); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    gridOf = Array.from({ length: N }, (_, i) => i);
    for (let i = N - 1; i > 0; i--) { const j = Math.floor(r2() * (i + 1)); [gridOf[i], gridOf[j]] = [gridOf[j], gridOf[i]]; }
    const cost = () => {
      let c = 0;
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        if (specs[i].src !== specs[j].src) continue;
        const a = gridOf[i], b = gridOf[j];
        let dc = Math.abs((a % GC) - (b % GC)), dr = Math.abs(Math.floor(a / GC) - Math.floor(b / GC));
        dc = Math.min(dc, GC - dc); dr = Math.min(dr, GR - dr);
        const d = Math.hypot(dc, dr); if (d < 3.2) c += 3.2 - d;
      }
      return c;
    };
    for (let k = 0, c = cost(); k < 900 && c > 0; k++) {
      const i = Math.floor(r2() * N), j = Math.floor(r2() * N); if (i === j) continue;
      [gridOf[i], gridOf[j]] = [gridOf[j], gridOf[i]];
      const c2 = cost(); if (c2 <= c) c = c2; else [gridOf[i], gridOf[j]] = [gridOf[j], gridOf[i]];
    }
  }
  function measure() {
    const r = host.getBoundingClientRect(); W = r.width; H = r.height;
    let best = null;
    [[12, 6], [9, 8], [8, 9], [6, 12]].forEach(([cols, rows]) => {
      const need = Math.max(W / ((cols - 1) * (1 + GAP)), H / ((rows - 1) * (1.25 + GAP)));
      if (!best || need < best.need) best = { cols, rows, need };
    });
    GC = best.cols; GR = best.rows; buildGrid();
    const cw = Math.max(clamp(W * 0.092, 84, 160), best.need * 1.002); CW = cw;
    const cellW = cw * (1 + GAP), cellH = cw * (1.25 + GAP);
    WW = GC * cellW; WH = GR * cellH;
    const IW = W * 1.35, IH = H * 1.9;                                                          // the scatter the page opens on
    const tw = Math.min(W * 0.5, 640) / 2 + 18, th = Math.min(H * 0.15, 130) + 10;              // the clear space round the title
    cards.forEach(c => {
      c.w = cw; c.h = cw * 1.25;
      c.el.style.width = c.w + "px"; c.el.style.height = c.h + "px";
      c.x = ((c.col + 0.5 + c.jx) / COLS - 0.5) * IW; c.y = ((c.row + 0.5 + c.jy) / ROWS - 0.5) * IH;   // where it sits in the scatter, from the middle of the screen
      const cell = gridOf[c.i]; c.gx = ((cell % GC) + 0.5) * cellW - WW / 2; c.gy = (Math.floor(cell / GC) + 0.5) * cellH - WH / 2;   // and where it sits in the grid
      const inView = Math.abs(c.x) < W / 2 + c.w * 0.3 && Math.abs(c.y) < H / 2 + c.h * 0.3;
      const inTitle = Math.abs(c.x) < tw + c.w / 2 && Math.abs(c.y) < th + c.h / 2;
      c.intro = inView && !inTitle;                                                              // on screen when the page opens
      c.d = Math.hypot(c.gx, c.gy) / Math.hypot(WW / 2, WH / 2);
    });
    /* where everyone stands when sorted: the studios in a row (two rows on a narrow screen), each a small block of photos under its logo */
    {
      const perRow = W < 760 ? 4 : groups.length, bands = Math.ceil(groups.length / perRow), mX = W * 0.04, top = clamp(H * 0.2, 150, 210), bot = clamp(H * 0.13, 96, 130);
      const gw = (W - mX * 2) / perRow, bandH = (H - top - bot) / bands, labH = 46, gap = Math.max(4, gw * 0.03), nmax = Math.max(...groups.map(g => g.list.length));
      let k = 3, sW = 0;
      for (; k <= 8; k++) { sW = (gw * 0.86 - (k - 1) * gap) / k; if (Math.ceil(nmax / k) * (sW * 1.25 + gap) <= bandH - labH) break; }
      sW = Math.min(sW, 92);
      groups.forEach((g, gi) => {
        const x0 = mX + (gi % perRow) * gw, y0 = top + Math.floor(gi / perRow) * bandH;
        g.el.style.transform = `translate3d(${x0.toFixed(1)}px,${y0.toFixed(1)}px,0)`; g.el.style.width = (gw * 0.86).toFixed(1) + "px";
        g.list.forEach((c, j) => {
          c.sx = x0 + (j % k) * (sW + gap) + sW / 2 - W / 2; c.sy = y0 + labH + Math.floor(j / k) * (sW * 1.25 + gap) + sW * 0.625 - H / 2; c.ss = sW / cw;
          c.sd = (gi / groups.length) * 0.5 + (j / Math.max(1, g.list.length)) * 0.22;   // the columns fill one after another, left to right
        });
      });
    }
    ox = zero.offsetLeft + zero.offsetWidth / 2 - num.offsetWidth / 2;                          // where the 0 sits in the number, from its middle
    oy = zero.offsetTop + zero.offsetHeight / 2 - num.offsetHeight / 2 - zero.offsetHeight * 0.02;
  }

  /* the pan on the canvas */
  let px = 0, py = 0, vx = 0, vy = 0, drag = null, dragged = false, ptr = null, mx = 0, my = 0, m = 0, goal = 0, visible = false, raf = 0, last = 0;
  const DRIFT = [-10, -6];
  field.addEventListener("pointerdown", e => {
    if (m < 0.97 || e.button !== 0 || sorted) return;
    drag = { x: e.clientX, y: e.clientY, px, py, hx: [] }; dragged = false;
  });
  addEventListener("pointermove", e => {
    ptr = { x: e.clientX, y: e.clientY }; mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5;
    if (!drag) { if (m < 0.3) kick(); return; }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!dragged && Math.hypot(dx, dy) > 6) { dragged = true; try { field.setPointerCapture(e.pointerId); } catch (_) {} }
    if (!dragged) return;
    px = drag.px + dx; py = drag.py + (coarse ? 0 : dy);
    drag.hx.push([performance.now(), px, py]); if (drag.hx.length > 6) drag.hx.shift();
    kick();
  });
  addEventListener("pointerup", () => {
    if (!drag) return;
    if (dragged && drag.hx.length > 1) { const a = drag.hx[0], z = drag.hx[drag.hx.length - 1], dt = Math.max(16, z[0] - a[0]) / 1000; vx = (z[1] - a[1]) / dt; vy = (z[2] - a[2]) / dt; }
    drag = null; setTimeout(() => (dragged = false), 0); kick();
  });
  document.addEventListener("mouseleave", () => (ptr = null));
  field.addEventListener("click", e => { if (dragged) { e.preventDefault(); e.stopPropagation(); } }, true);

  function readScroll() {
    const r = sec.getBoundingClientRect(), span = Math.max(1, r.height - innerHeight);
    goal = reduce ? 1 : clamp(-r.top / span);
    visible = r.bottom > -100 && r.top < innerHeight + 100;
    document.body.classList.toggle("in-team", r.top <= innerHeight * 0.25 && r.bottom >= innerHeight * 0.75);
  }

  const T = { a0: 0.02, a1: 0.30, b1: 0.47, n0: 0.40, n1: 0.52, z0: 0.62, z1: 0.90, w0: 0.64 };
  function frame(t) {
    raf = 0;
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t;
    m = reduce ? goal : m + (goal - m) * (1 - Math.exp(-dt * 9));
    if (Math.abs(goal - m) < 0.0004) m = goal;
    const explore = m > 0.97;
    host.classList.toggle("is-explore", explore);
    host.classList.toggle("is-drag", !!drag && dragged);

    if (!reduce) { const to = 0;   // Sort now lays everyone out in rows (below); the canvas just steps back
      sm += clamp(to - sm, -dt / 1.5, dt / 1.5); }
    host.classList.toggle("is-sorted", sm > 0.5 && explore); grpBox.style.opacity = explore ? ss(0.55, 1, sm).toFixed(3) : "0";
    if (explore && !drag && !reduce && sm === 0) {
      vx *= Math.exp(-dt * 2.4); vy *= Math.exp(-dt * 2.4);
      let ex = 0, ey = 0;
      if (ptr && !coarse) {                                                // near an edge: slide that way
        const band = Math.min(W, H) * 0.14, r = host.getBoundingClientRect(), lx = ptr.x - r.left, ly = ptr.y - r.top;
        if (lx >= 0 && lx <= W && ly >= 0 && ly <= H) {
          if (lx < band) ex = (1 - lx / band) * 240; else if (lx > W - band) ex = -(1 - (W - lx) / band) * 240;
          if (ly < band) ey = (1 - ly / band) * 240; else if (ly > H - band) ey = -(1 - (H - ly) / band) * 240;
        }
      }
      px += (DRIFT[0] + vx + ex) * dt; py += (coarse ? 0 : DRIFT[1] + vy + ey) * dt;
    } else if (m < 0.9) { const k = Math.exp(-dt * 5); px *= k; py *= k; vx = vy = 0; }   // back up the page: the wall settles to where it began

    /* the number: counts up, holds, then the camera dives into its 0 */
    const nIn = ss(T.n0, T.n1, m), zk = ss(T.z0, T.z1, m), Z = Math.exp(Math.log(26) * zk * zk);
    const count = Math.round(DES.n * ss(T.n0 - 0.02, T.n1 + 0.04, m)), s3 = String(count).padStart(3, "0");
    digits.forEach((d, i) => { const ch = s3[i]; if (d.textContent !== ch) d.textContent = ch; });
    const nAlpha = nIn * (1 - ss(0.80, 0.92, m));
    num.style.opacity = nAlpha.toFixed(3);
    num.style.visibility = nAlpha < 0.005 ? "hidden" : "visible";
    num.style.transform = `translate3d(${(-ox * Z * zk).toFixed(1)}px,${(-oy * Z * zk).toFixed(1)}px,0) scale(${(lerp(0.86, 1, nIn) * Z).toFixed(4)})`;

    /* the title and the hints */
    const tA = 1 - ss(0.0, 0.16, m);
    title.style.opacity = tA.toFixed(3); title.style.visibility = tA < 0.005 ? "hidden" : "visible";
    title.style.transform = `translate3d(0,${(-m * 160).toFixed(1)}px,0)`;
    cue.style.opacity = (1 - ss(0, 0.05, m)).toFixed(3);
    const hA = ss(0.93, 1, m); head.style.opacity = hA.toFixed(3); hint.style.opacity = hA.toFixed(3);
    filt.style.opacity = hA.toFixed(3); filt.style.pointerEvents = hA > 0.6 ? "auto" : "none"; filt.style.visibility = hA < 0.01 ? "hidden" : "visible";

    /* the cards */
    const cx = W / 2, cy = H / 2;
    const zw = lerp(0.1, 1, ss(T.z0, T.z1 + 0.02, m));
    for (const c of cards) {
      let x, y, s, rot, a;
      if (m < 0.56) {                                                       // wall -> pile -> gone
        const e = ss(T.a0 + c.lag, T.a1 + c.lag * 0.4, m);
        const par = (1 - e) * (1 - ss(0, 0.1, m)) * c.para;
        x = lerp(c.x, c.pile[0] * W, e) + mx * par * 2; y = lerp(c.y, c.pile[1] * H, e) + my * par * 2;
        s = lerp(1, 0.6, e) * (1 - 0.7 * ss(T.a1, T.b1, m)); rot = lerp(c.rot, c.prot, e);
        a = c.intro ? 1 - ss(T.a1 + 0.02, T.b1, m) : 0;
      } else {                                                              // the endless wall, arriving from far away
        const wx = wrap(c.gx + px + WW / 2, WW) - WW / 2, wy = wrap(c.gy + py + WH / 2, WH) - WH / 2;
        x = wx * zw; y = wy * zw; s = zw; rot = 0;
        a = ss(T.w0 + c.d * 0.12, T.w0 + 0.16 + c.d * 0.12, m);
        if (sm > 0) { const e = ss(0, 1, clamp((sm - c.sd * 0.6) / 0.4)); x = lerp(x, c.sx, e); y = lerp(y, c.sy, e); s = lerp(s, c.ss, e); }
      }
      const px_ = cx + x - c.w / 2, py_ = cy + y - c.h / 2;
      const vis = a > 0.003 && px_ > -c.w * 2 && px_ < W + c.w && py_ > -c.h * 2 && py_ < H + c.h;
      if (vis !== c.vis) { c.vis = vis; c.el.style.display = vis ? "" : "none"; }
      if (vis) { c.el.style.opacity = a.toFixed(3); c.el.style.transform = `translate3d(${px_.toFixed(1)}px,${py_.toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg) scale(${s.toFixed(3)})`; }
    }
    const moving = Math.abs(goal - m) > 0.0004 || (sorted ? sm < 1 : sm > 0) || (explore && !reduce && !sorted) || (m < 0.3 && ptr) || Math.hypot(vx, vy) > 2 || (m < 0.9 && Math.abs(px) + Math.abs(py) > 0.5);
    if (visible && moving && !reduce) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && visible) { last = 0; raf = requestAnimationFrame(frame); } }

  measure(); readScroll();
  if (reduce) { sec.classList.add("is-still"); m = goal = 1; } else m = goal;
  frame(performance.now());
  addEventListener("scroll", () => { readScroll(); kick(); }, { passive: true });
  addEventListener("resize", () => { measure(); readScroll(); kick(); }, { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); readScroll(); kick(); });
  window.SFTeamWall = { count: N };
})();
