/* Studiofy wave 2: six ideas from the reference sites, rebuilt in our own language.
   1 smooth scroll   2 capability specs   3 case cards that open out as a fan   4 quote cards that fall and turn over
   5 "how we think": the manifesto edited in a design tool
   Runs after app.js and wave1.js. Everything respects prefers-reduced-motion. */
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pad = n => String(n).padStart(2, "0");
  const SFd = window.SF || {};

  /* ---------- 1. smooth scroll: the wheel glides, everything else stays native ---------- */
  if (!reduce && fine) {
    const se = document.scrollingElement || document.documentElement;
    let target = 0, cur = 0, raf = 0, last = 0;
    const maxY = () => se.scrollHeight - innerHeight;
    const inner = el => { for (; el && el !== document.body && el.nodeType === 1; el = el.parentElement) { const s = getComputedStyle(el); if (/(auto|scroll)/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 1) return true; } return false; };
    function loop(now) {
      const dt = Math.max(0.001, Math.min(0.05, (now - last) / 1000 || 0.016)); last = now;
      cur += (target - cur) * (1 - Math.exp(-dt * 8.5));
      if (Math.abs(target - cur) < 0.4) cur = target;
      scrollTo(0, cur);
      raf = cur === target ? 0 : requestAnimationFrame(loop);
    }
    addEventListener("wheel", e => {
      if (e.ctrlKey || e.defaultPrevented || document.body.classList.contains("lock") || Math.abs(e.deltaX) > Math.abs(e.deltaY) || inner(e.target)) return;
      e.preventDefault();
      const dy = e.deltaMode === 1 ? e.deltaY * 34 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
      if (!raf) { target = cur = scrollY; last = performance.now(); }
      target = clamp(target + dy, 0, maxY());
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: false });
    /* a scrollbar drag, a key press or a link jump while we glide: let go and follow the page */
    addEventListener("scroll", () => { if (raf && Math.abs(scrollY - cur) > 3) { cancelAnimationFrame(raf); raf = 0; } }, { passive: true });
    window.__sfSmooth = true;
  }

  /* ---------- 2. capability cards: what you get, how long, which studios ---------- */
  if (SFd.capSpecs && SFd.capabilities) {
    $$(".scard").forEach((c, i) => {
      const sp = SFd.capSpecs[i], d = $(".d", c), name = SFd.capabilities[i] && SFd.capabilities[i][0]; if (!sp || !d || !name) return;
      const studios = (SFd.studios || []).filter(s => s.caps.some(k => name === k || name.startsWith(k))).map(s => s.name);
      const w = document.createElement("div"); w.className = "dwrap"; d.replaceWith(w);
      w.append(d); w.insertAdjacentHTML("beforeend", `<dl class="specs"><div><dt>What you get</dt><dd>${esc(sp[0])}</dd></div><div><dt>How long</dt><dd>${esc(sp[1])}</dd></div><div><dt>Which studios</dt><dd>${studios.length ? esc(studios.join(" · ")) : "Every studio"}</dd></div></dl>`);
    });
  }

  /* ---------- big project screens behind the fan: drawn in code, one per case study ---------- */
  const UI = {
    "the-claim-that-settles-itself": `<div class="u-top"><b>Claim 2024-0481</b><span class="u-pill">Settled</span></div>
      <div class="u-body"><div class="u-hero"><small>Your claim</small><h4>Paid in 48 hours.</h4><p>The money is in your account ending 4471. Nothing more to do.</p></div>
      <ol class="u-steps"><li class="d"><i></i>Reported</li><li class="d"><i></i>Photos</li><li class="d"><i></i>Assessed</li><li class="d"><i></i>Paid</li></ol>
      <div class="u-grid"><div class="u-card"><small>Time to settle</small><b>48h</b></div><div class="u-card"><small>Calls made</small><b>1</b></div><div class="u-card"><small>Next</small><b>None</b></div><div class="u-card wide"><small>Message from Meera, your adjuster</small><p>I have everything I need. You will not need to call again.</p></div></div></div>`,
    "47-screens-became-9": `<div class="u-top"><b>Open an account</b><span>Step 4 of 9</span></div>
      <div class="u-body"><div class="u-dots">${Array.from({ length: 9 }, (_, i) => `<i class="${i < 4 ? "d" : ""}"></i>`).join("")}</div>
      <div class="u-hero"><small>Question 4</small><h4>What is your PAN?</h4><div class="u-input">ABCDE1234F<span></span></div><p class="u-why">Why we ask: the law needs it once, so you will not be asked again.</p><div class="u-btns"><span class="u-btn">Continue</span><span class="u-btn ghost">Save and come back</span></div></div></div>`,
    "one-system-fourteen-products": `<div class="u-top"><b>Parts library</b><span>v3.2 · 14 products</span></div>
      <div class="u-body"><div class="u-sw">${[0.95, 0.8, 0.65, 0.5, 0.38, 0.28, 0.2].map(a => `<i style="opacity:${a}"></i>`).join("")}</div>
      <div class="u-grid4"><div class="u-card"><span class="u-btn">Button</span><span class="u-btn ghost">Secondary</span></div><div class="u-card"><div class="u-input">Label<span></span></div></div><div class="u-card"><div class="u-tog"><i></i></div><div class="u-tog on"><i></i></div></div><div class="u-card"><span class="u-chip">Tag</span><span class="u-chip on">Selected</span></div><div class="u-card wide"><small>Card</small><b>One set of parts</b><p>Built once in code and in Figma, used by fourteen teams.</p></div><div class="u-card"><small>Ships in</small><b>days</b></div></div></div>`,
    "a-form-nobody-fears": `<div class="u-top"><b>Application</b><span class="u-lang"><u>English</u> · తెలుగు</span></div>
      <div class="u-body u-split"><div class="u-chat"><p class="b l">What is your name?</p><p class="b r">Lakshmi Devi</p><p class="b l">Where do you live?</p><p class="b r">Nalgonda</p><p class="b l">Is anyone helping you today?</p><p class="b r typing"><i></i><i></i><i></i></p></div>
      <div class="u-ringbox"><div class="u-ring"><b>83%</b></div><small>Finish the form in one sitting</small></div></div>`
  };

  /* A tilted wall of twelve project screens for each case. The first kind is drawn in detail (UI above); the others are made from the case's own title, numbers, brief and "what we made". */
  const tileHTML = (c, kind) => {
    const n = (c.numbers || []).slice(0, 3), made = (c.made || []).slice(0, 3);
    if (kind === "ui") return UI[c.slug] || "";
    if (kind === "hero") return `<div class="u-top"><b>${esc(c.industry)}</b><span>${esc(c.client)}</span></div><div class="u-body"><div class="u-hero"><small>Case study</small><h4>${esc(c.title)}</h4><p>${esc(c.line)}</p></div><div class="u-btns"><span class="u-btn">Read the case</span><span class="u-btn ghost">${c.weeks} weeks</span></div></div>`;
    if (kind === "nums") return `<div class="u-top"><b>What changed</b><span>${esc(c.industry)}</span></div><div class="u-body"><div class="u-grid3">${n.map(x => `<div class="u-card"><small>${esc(x[2])}</small><b>${esc(x[1] || x[0])}</b>${x[1] ? `<p>was ${esc(x[0])}</p>` : ""}</div>`).join("")}</div></div>`;
    if (kind === "made") return `<div class="u-top"><b>What we made</b><span>${made.length} parts</span></div><div class="u-body u-list">${made.map(m => `<div class="u-row"><i></i><div><b>${esc(m[0])}</b><p>${esc(m[1])}</p></div></div>`).join("")}</div>`;
    return `<div class="u-top"><b>The brief</b><span>${c.weeks} weeks</span></div><div class="u-body"><div class="u-hero"><small>They asked</small><h4 class="s">“${esc(c.brief)}”</h4></div><div class="u-card"><small>What we found</small><p>${esc(c.found)}</p></div></div>`;
  };
  const KINDS = ["ui", "hero", "nums", "made", "brief", "ui", "made", "hero", "nums", "ui", "brief", "made"];
  const wallHTML = c => KINDS.map((k, i) => { const dark = i % 3 === 0; return `<div class="ui-tile" style="--bg:${dark ? c.pal[0] : "#f3f2ea"};--tx:${dark ? c.pal[2] : "#0b0b0a"};--ac:${dark ? c.pal[1] : c.pal[0]}"><div class="u-win">${tileHTML(c, k)}</div></div>`; }).join("");

  /* ---------- 3. case studies: a wide fan of cards, each case followed by two of the things we made ---------- */
  (function fan() {
    const car = $("#homeCases"); if (!car || !SFd.cases || reduce) return;
    const sec = car.closest("section"), el = document.createElement("div");
    const studioOf = c => { const s = (SFd.studios || []).find(x => x.slug === c.studio); return s ? s.name : ""; };
    const deck = [];
    SFd.cases.forEach((c, ci) => {
      deck.push({ ci, href: `case.html?c=${c.slug}`, img: `assets/cases/${c.slug}.jpg`, tags: [c.industry, studioOf(c)].filter(Boolean), title: c.title, line: c.line });
      (c.made || []).slice(0, 2).forEach((m, k) => deck.push({ ci, href: `case.html?c=${c.slug}`, img: `assets/cases/${c.slug}-${k + 1}.jpg`, tags: [c.industry, "What we made"], title: m[0], line: m[1] }));
    });
    const n = deck.length;
    el.className = "fan"; el.id = "caseFan"; el.style.setProperty("--n", n);
    el.innerHTML = `<div class="fan-sticky"><div class="fan-ui" aria-hidden="true">${SFd.cases.map(c => `<div class="ui-wall">${wallHTML(c)}</div>`).join("")}</div>
      <div class="fan-stage">${deck.map((d, i) => `<a class="fan-card" href="${d.href}" data-i="${i}" aria-label="${esc(d.title)}"><div class="art"><img src="${d.img}" alt="" loading="lazy" decoding="async"></div><div class="tags">${d.tags.map(t => `<span>${esc(t)}</span>`).join("")}</div><div class="cc"><h3>${esc(d.title)}</h3><p>${esc(d.line)}</p></div></a>`).join("")}</div></div>`;
    car.after(el); sec.classList.add("has-fan");
    const cards = $$(".fan-card", el), screens = $$(".ui-wall", el), num = { textContent: "" };
    const unit = () => $$(".ui-tile", el).forEach(t => t.style.setProperty("--u", (t.offsetWidth / 100).toFixed(2) + "px"));
    /* Infinite deck. The cards stand in a ring: after the last comes the first again, so there is no end.
       The deck turns when you scroll (wheel or trackpad) with the pointer over the cards, and it never runs out.
       Scroll anywhere else on the section and the page simply carries on down. A card comes to rest in the middle when you stop. */
    const ncase = SFd.cases.length, sticky = $(".fan-sticky", el);
    const wrapN = (d, m) => d - m * Math.round(d / m);
    const caseStart = []; deck.forEach((d, i) => { if (caseStart[d.ci] === undefined) caseStart[d.ci] = i; });
    let cur = 0, tgt = 0, raf = 0, last = 0, snapT = 0;
    const zf = () => +el.dataset.zf || 0;
    const live = () => { const r = el.getBoundingClientRect(), total = el.offsetHeight - innerHeight; return r.top <= 1 && r.bottom >= innerHeight - 1 && -r.top >= zf() * total - 2; };   // pinned, and the zoom into the section is over
    const read = () => 0;
    function paint(pos) {
      const cw = cards[0].offsetWidth || 560;
      cards.forEach((c, i) => {
        const d = wrapN(i - pos, n), a = Math.abs(d);
        c.style.transform = `translate(-50%, -50%) translate3d(${(d * cw * 0.5).toFixed(1)}px, ${(a * a * 14).toFixed(1)}px, ${(-a * 120).toFixed(1)}px) rotate(${(d * 4.2).toFixed(2)}deg) scale(${(1 - Math.min(a, 3) * 0.055).toFixed(3)})`;
        c.style.opacity = clamp(1.9 - a * 0.52).toFixed(3); c.style.zIndex = String(200 - Math.round(a * 20));
        c.classList.toggle("on", a < 0.45);
      });
      /* which project is lit follows the ring, so a screen crossfades while its last card leaves and the next case arrives (the last case flows round to the first) */
      const pm = ((pos % n) + n) % n, lo = Math.floor(pm) % n, hi = (lo + 1) % n, fr = pm - Math.floor(pm);
      const cp = deck[lo].ci + wrapN(deck[hi].ci - deck[lo].ci, ncase) * fr;
      screens.forEach((s, i) => {
        const d = wrapN(i - cp, ncase), w = clamp((1 - Math.abs(d) - 0.3) / 0.4), g = w * w * (3 - 2 * w), lp = wrapN(pos - (caseStart[i] || 0), n);
        s.style.opacity = (g * 0.95).toFixed(3); s.style.display = g < 0.01 ? "none" : "";   // a screen nobody can see is not rendered at all (it is a very large layer)
        s.style.transform = "translate(-50%, -50%) rotate(-24deg)";   // the screens behind hold still; only the cards on top move
      });
      num.textContent = pad((((Math.round(pos)) % n) + n) % n + 1);
    }
    function loop(now) {
      raf = 0; const dt = Math.max(0.001, Math.min(0.05, (now - last) / 1000 || 0.016)); last = now;
      cur += (tgt - cur) * (1 - Math.exp(-dt * 6)); if (Math.abs(tgt - cur) < 0.0015) cur = tgt;
      paint(cur); if (cur !== tgt) raf = requestAnimationFrame(loop);
    }
    const kick = () => { if (el.offsetParent === null) return; if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    addEventListener("resize", () => { unit(); if (el.offsetParent !== null) paint(cur); });
    /* the wheel only turns the deck while the pointer is on a card; anywhere else it is left alone, so the page scrolls on down */
    const stage = $(".fan-stage", el);
    /* the cards run on their own, round and round, while the section is on screen; the wheel always scrolls the page */
    { let on = false, lt = 0; const SPEED = 0.28;   // cards a second
      new IntersectionObserver(es => { on = es[0].isIntersecting; if (on) { lt = 0; requestAnimationFrame(drift); } }).observe(el);
      function drift(t) { if (!on) return; const dt = lt ? Math.min(0.05, (t - lt) / 1000) : 0; lt = t; if (!reduce) { tgt += SPEED * dt; cur = tgt; paint(cur); } requestAnimationFrame(drift); } }
    stage.addEventListener("wheel", e => {
      return;
      if (!e.target.closest(".fan-card") || !live() || e.ctrlKey) return;
      const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY, k = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
      e.preventDefault();
      tgt += Math.max(-1.2, Math.min(1.2, (dx * k) / 260));
      clearTimeout(snapT); snapT = setTimeout(() => { tgt = Math.round(tgt); kick(); }, 170);
      kick();
    }, { passive: false });
    cards.forEach((c, i) => c.addEventListener("click", e => {
      const d = wrapN(i - cur, n);
      if (Math.abs(d) < 0.4) return;   // the centre card is a link: it opens the case study in a pop-up (app.js)
      e.preventDefault(); tgt = Math.round(cur + d); kick();
    }));
    /* folds.js drives the deck with the wheel once the fold's own scroll is done: one card at a time, first to last */
    { const fs = el.closest("section"); if (fs) fs.__foldEnd = () => Math.round(el.getBoundingClientRect().top + scrollY + el.offsetHeight - innerHeight); }   // the fold ends while the deck is still pinned and centred
    window.__sfFan = { sec: el.closest("section"), n, pos: () => tgt, turn(dx) { tgt = Math.max(0, Math.min(n - 1, tgt + Math.max(-1.2, Math.min(1.2, dx / 260)))); clearTimeout(snapT); snapT = setTimeout(() => { tgt = Math.round(tgt); kick(); }, 170); kick(); } };
    unit(); paint(0);
  })();

  /* ---------- 4. quotes: the cards fall into place when the section is reached, and turn over on click ---------- */
  (function voices() {
    const host = $("#vcards"), sec = $("#voices"); if (!host || !sec || !SFd.voices) return;
    const pos = [[19, 4, -5], [40, 0, 3], [61, 6, 6], [29, 40, 4], [51, 38, -5]];
    host.innerHTML = SFd.voices.map((v, i) => { const p = pos[i % pos.length]; return `<button type="button" class="vc t-${v.tone}" aria-pressed="false" style="--x:${p[0]}%;--y:${p[1]}%;--r:${p[2]}deg;--dur:${9 + (i % 3) * 1.8}s;--dl:0s"><span class="vc-in"><span class="vc-f"><span class="vc-q" aria-hidden="true">“</span><span><h3>${esc(v.project)}</h3><small>${esc(v.industry)}</small><span class="vc-turn"><i aria-hidden="true">↻</i>Turn over</span></span></span><span class="vc-b"><blockquote>${esc(v.quote)}</blockquote><cite>${esc(v.who)}</cite></span></span></button>`; }).join("");
    const cards = $$(".vc", host);
    cards.forEach(b => b.addEventListener("click", () => { const on = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(on)); }));
    if (reduce) return;
    host.classList.add("pre");
    let fell = false;
    function fall() {
      if (fell) return; fell = true;
      const small = innerWidth <= 860;
      cards.forEach((c, i) => {
        const r = c.getBoundingClientRect(), dist = small ? 300 : Math.max(420, r.top + 460), r0 = (i % 2 ? 1 : -1) * (24 + (i * 13) % 22);
        c.style.animation = "none";
        const a = c.animate([
          { translate: `0 ${-dist}px`, rotate: `${r0}deg`, opacity: 0, offset: 0, easing: "cubic-bezier(0.4, 0, 0.9, 0.6)" },
          { opacity: 1, offset: 0.1 },
          { translate: "0 0", rotate: `${-r0 * 0.08}deg`, opacity: 1, offset: 0.66, easing: "cubic-bezier(0.1, 0.6, 0.3, 1)" },
          { translate: "0 -16px", rotate: `${r0 * 0.03}deg`, offset: 0.82, easing: "cubic-bezier(0.5, 0, 0.5, 1)" },
          { translate: "0 0", rotate: "0deg", opacity: 1, offset: 1 }
        ], { duration: 1900, delay: i * 150, fill: "both", easing: "linear" });
        host.classList.remove("pre");
        const done = () => { a.cancel(); c.style.animation = ""; };
        a.finished.then(done, done);
      });
    }
    new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { fall(); io.disconnect(); } }, { threshold: small() ? 0.12 : 0.3 }).observe(sec);
    function small() { return innerWidth <= 860; }
    let tk = false;
    const paint = () => { tk = false; const r = sec.getBoundingClientRect(), p = clamp((innerHeight - r.top) / (r.height + innerHeight)); cards.forEach((c, i) => c.style.setProperty("--py", ((0.5 - p) * (i % 3 - 1 + 0.5) * 120).toFixed(1) + "px")); };
    addEventListener("scroll", () => { if (!tk) { tk = true; requestAnimationFrame(paint); } }, { passive: true }); paint();
  })();

  /* ---------- 5. how we think: the manifesto, edited in a design tool as you scroll ---------- */
  (function think() {
    const sec = $("#think"); if (!sec) return;
    const art = $(".tk-art", sec), stage = $(".tk-stage", sec), railLis = $$(".tk-rail li", sec), lineB = $("#tkLine b", sec), lineS = $("#tkLine span", sec), sel = $(".tk-sel", sec), txt = $(".tk-text", sec), dim = $(".tk-dim", sec);
    const MV = (window.SF && SF.moves) || [["Listen", ""], ["Frame", ""], ["Make", ""], ["Prove", ""]], MAP = [0, 1, 1, 2, 2, 3, 3];
    const c1 = $(".c1", sec), c2 = $(".c2", sec), rows = $$(".tk-row", sec), outs = rows.map(r => $("output", r));
    const T = [
      { name: "Start", fw: 400, ls: 0, lh: 1.5, big: false, w: "Regular 400", tr: "0%", ld: "150%", hot: -1, who: 1, at: [0.1, 0.8], say: "Fine. But nobody reads this." },
      { name: "Size", fw: 400, ls: 0, lh: 1.5, big: true, w: "Regular 400", tr: "0%", ld: "150%", hot: 1, who: 2, at: [0.48, 0.2], say: "Bigger. Say it like you mean it." },
      { name: "Weight", fw: 700, ls: 0, lh: 1.5, big: true, w: "Bold 700", tr: "0%", ld: "150%", hot: 2, who: 1, at: [0.12, 0.84], say: "Heavier. It's a claim, not a caption." },
      { name: "Tracking", fw: 700, ls: -0.045, lh: 0.98, big: true, w: "Bold 700", tr: "−4.5%", ld: "98%", hot: 3, who: 2, at: [0.44, 0.86], say: "Tighter. Take the air out." },
      { name: "Colour", fw: 700, ls: -0.045, lh: 0.98, big: true, w: "Bold 700", tr: "−4.5%", ld: "98%", hot: 4, who: 1, at: [0.1, 0.22], say: "One accent is enough." },
      { name: "Details", fw: 700, ls: -0.045, lh: 0.98, big: true, w: "Bold 700", tr: "−4.5%", ld: "98%", hot: 5, who: 2, at: [0.5, 0.88], say: "Ship it ✓" },
      { name: "Frame", fw: 700, ls: -0.045, lh: 0.98, big: true, w: "Bold 700", tr: "−4.5%", ld: "98%", hot: 6, who: 1, at: [0.1, 0.2], say: "Put it on black. Now it can't be missed." }
    ];
    const idle = { 1: [0.84, 0.1], 2: [0.88, 0.86] };
    const cu = { 1: c1, 2: c2 };
    let cur = -1, big = 60, dimRaf = 0;
    function sizes() { const w = art.clientWidth; big = Math.max(30, Math.min(78, w * 0.072)); if (cur >= 1) txt.style.setProperty("--fs", big + "px"); }
    function place(c, p, talk) { const W = art.clientWidth, x = Math.max(6, Math.min(p[0] * W, W - (talk ? Math.max(c.querySelector(".say").offsetWidth, 190) + 24 : 110))); c.style.transform = `translate(${x.toFixed(0)}px, ${(p[1] * art.clientHeight).toFixed(0)}px)`; }
    function track(ms) { cancelAnimationFrame(dimRaf); const t0 = performance.now(); const f = () => { dim.textContent = Math.round(sel.offsetWidth) + " × " + Math.round(sel.offsetHeight); if (performance.now() - t0 < ms) dimRaf = requestAnimationFrame(f); }; f(); }
    function apply(i, instant) {
      if (i === cur) return; cur = i; const s = T[i];
      sec.dataset.step = i;
      txt.style.setProperty("--fs", (s.big ? big : 17) + "px"); txt.style.setProperty("--fw", s.fw); txt.style.setProperty("--ls", s.ls + "em"); txt.style.setProperty("--lh", s.lh);
      const mv = MAP[i]; sec.dataset.move = mv; sec.style.setProperty("--p", mv / 3);
      railLis.forEach((li, k) => { li.classList.toggle("on", k === mv); li.classList.toggle("done", k < mv); });
      if (lineB.dataset.m !== String(mv)) { lineB.dataset.m = mv; lineB.textContent = pad(mv + 1) + " \u00b7 " + MV[mv][0]; lineS.textContent = MV[mv][1]; lineB.parentNode.classList.remove("sw"); void lineB.offsetWidth; lineB.parentNode.classList.add("sw"); }
      outs[0].textContent = s.big ? Math.round(big) : "17"; outs[1].textContent = s.w; outs[2].textContent = s.tr; outs[3].textContent = s.ld;
      outs[4].innerHTML = '<i class="tk-swatch"></i>' + (i >= 4 ? "#33F0FF" : "#0B0B0A"); outs[5].textContent = i >= 5 ? "Scribble" : "None"; outs[6].innerHTML = i >= 6 ? '<i class="tk-swatch"></i>#0B0B0A' : "None";
      const hotSet = [[], [0], [1], [2, 3], [4], [5], [6]][i]; rows.forEach((r, k) => r.classList.toggle("hot", hotSet.includes(k)));
      const sp = cu[s.who], other = cu[s.who === 1 ? 2 : 1];
      $(".say", sp).textContent = s.say;
      place(sp, s.at, true); place(other, idle[s.who === 1 ? 2 : 1]);
      sp.classList.add("talk"); other.classList.remove("talk");
      track(instant ? 0 : 1100);
    }
    sizes(); addEventListener("resize", () => { sizes(); if (cur >= 0) { const s = T[cur]; txt.style.setProperty("--fs", (s.big ? big : 17) + "px"); place(cu[T[cur].who], T[cur].at, true); place(cu[T[cur].who === 1 ? 2 : 1], idle[T[cur].who === 1 ? 2 : 1]); track(0); } });
    if (reduce) { apply(T.length - 1, true); return; }
    const paint = () => { const r = sec.getBoundingClientRect(), p = clamp(-r.top / Math.max(1, r.height - innerHeight)); apply(Math.min(T.length - 1, Math.floor(p * T.length)), false); };
    let tk = false; addEventListener("scroll", () => { if (!tk) { tk = true; requestAnimationFrame(() => { tk = false; paint(); }); } }, { passive: true });
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => { sizes(); cur = -1; paint(); });
    paint();
  })();
})();
