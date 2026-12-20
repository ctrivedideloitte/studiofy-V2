/* Studiofy — shared behaviour: chrome, motion, templates */
(function () {
  const SF = window.SF;
  const doc = document.documentElement;
  doc.classList.add("js");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const qs = new URLSearchParams(location.search);
  const page = document.body.dataset.page || "";
  const embed = qs.get("embed") === "1";                       // a case study shown inside the pop-up on another page
  if (embed) document.documentElement.classList.add("embed");
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------- icons (drawn, one stroke weight) ---------- */
  const I = {
    arrow: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h12M10 4l5 5-5 5"/></svg>',
    left: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 10H4M9 5l-5 5 5 5"/></svg>',
    right: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10h12M11 5l5 5-5 5"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c.6 6.6 4.9 11.4 12 12-7.1.6-11.4 5.4-12 12-.6-6.6-4.9-11.4-12-12C7.1 11.4 11.4 6.6 12 0z"/></svg>',
    play: '<svg width="30" height="30" viewBox="0 0 30 30" fill="currentColor"><path d="M9 5.5v19l16-9.5z"/></svg>'
  };

  /* ---------- icon set: drawn once, one 1.75 stroke, 24px grid ---------- */
  const ICO = {
    search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4.2-4.2",
    layout: "M4 5h7v7H4zM14 5h6v4h-6zM14 12h6v7h-6zM4 15h7v4H4z",
    drop: "M12 3.2s6 6.1 6 10.3a6 6 0 0 1-12 0C6 9.3 12 3.2 12 3.2zM9.5 14a2.6 2.6 0 0 0 2.4 2.6",
    blocks: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 16.5h7M16.5 13v7",
    type: "M5 7V5h14v2M12 5v14M9 19h6",
    motion: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM10 8.5v7l6-3.5z",
    access: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM7.5 10l4.5 1 4.5-1M12 11v3.2M10 17.2l2-3 2 3M12 7.6v.01",
    nodes: "M6 4.3a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4zM18 4.3a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4zM12 15.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4zM8 7.2l3 8.6M16 7.2l-3 8.6",
    ear: "M7 10a5 5 0 0 1 10 0c0 2.6-2.2 3.3-2.9 5-.5 1.3-.3 3.3-2.6 3.3a2.5 2.5 0 0 1-2.5-2.5M10 10a2 2 0 0 1 4 0",
    frame: "M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16M12 10.2a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6z",
    pen: "M4 20l.9-4L16.6 4.3a2 2 0 0 1 2.8 2.8L7.7 18.8zM14.6 6.3l3.1 3.1",
    trend: "M4 17l5-5 4 4 7-8M15 8h5v5",
    users: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.8 20a6.2 6.2 0 0 1 12.4 0M16 4.4a3.5 3.5 0 0 1 0 6.2M21.2 20a6.2 6.2 0 0 0-3.9-5.7",
    pin: "M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11zM12 7.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4z",
    cube: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9",
    building: "M4 20V9l8-5 8 5v11M9 20v-5h6v5M9 11.5h.01M15 11.5h.01M4 20h16",
    clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3.2 2",
    repeat: "M4 12a8 8 0 0 1 13.6-5.7L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.6 5.7L4 15.5M4 20v-4.5h4.5",
    layers: "M12 3l9 5-9 5-9-5zM3 12.5l9 5 9-5M3 17l9 5 9-5",
    briefcase: "M4 8h16v11H4zM9 8V5.5h6V8M4 13h16",
    news: "M5 4h12v16H7a2 2 0 0 1-2-2zM17 8h3v10a2 2 0 0 1-2 2M8 8h6M8 12h6M8 16h4",
    calendar: "M4 6h16v14H4zM4 10.5h16M8 3.5v4M16 3.5v4",
    article: "M6 3.5h8.5L19 8v12.5H6zM14 3.5V9h5M9 13h7M9 16.5h5",
    award: "M12 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM8.6 13.3L7 21l5-3 5 3-1.6-7.7",
    user: "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 21a7.5 7.5 0 0 1 15 0",
    target: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 11.2a.8.8 0 1 0 0 1.6.8.8 0 0 0 0-1.6z",
    mail: "M3 6h18v12H3zM3.5 7l8.5 6 8.5-6",
    down: "M12 4v15M6 13.5l6 6 6-6",
    coffee: "M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10h2a2 2 0 0 1 0 4h-2M8 4v2.5M12 4v2.5",
    chat: "M4 5h16v11H9.5L5 20v-4H4z",
    mountain: "M3 19l6-10 4 6 2-3 6 7z",
    bag: "M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2"
  };
  const icon = (n, s = 24) => `<svg class="ico" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICO[n] || ICO.blocks}"/></svg>`;
  const CAP_ICONS = ["search", "layout", "drop", "blocks", "type", "motion", "access", "nodes"];
  const MOVE_ICONS = ["ear", "frame", "pen", "trend"];
  const STAT_ICONS = ["users", "pin", "cube", "building", "blocks", "clock", "repeat", "layers"];
  const TYPE_ICONS = { News: "news", Event: "calendar", Article: "article", Recognition: "award" };
  const btn = (href, label, cls = "") => `<a class="btn ${cls}" href="${href}">${label}<span class="ar">${I.arrow}</span></a>`;

  /* ---------- pictures: every image slot is a photograph (no generated blocks) ---------- */
  function rng(seed) { let h = 2166136261; for (const c of String(seed)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; }; }
  const hashOf = seed => { let h = 2166136261; for (const c of String(seed)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const WORK = ["photos/ritual-1", "photos/ritual-2", "photos/who-1", "photos/who-2", "photos/who-3", "photos/ritual-3", "cases/47-screens-became-9-1", "cases/47-screens-became-9-2", "cases/a-form-nobody-fears-1", "cases/a-form-nobody-fears-2", "cases/one-system-fourteen-products-1", "cases/one-system-fourteen-products-2", "cases/the-claim-that-settles-itself-1"];
  /* faces cut from the group photographs: [photo, x%, y%, zoom] */
  const FACES = [["who-1", 13, 29, 3.2], ["who-1", 44, 22, 3.4], ["who-1", 58, 27, 3.4], ["who-1", 79, 19, 3.2], ["who-1", 49, 52, 3.0], ["who-1", 80, 42, 3.0], ["who-2", 78, 53, 3.6], ["who-2", 90, 61, 3.6], ["who-3", 48, 30, 4.2], ["who-3", 20, 43, 3.8]];
  const slugOff = slug => (hashOf(slug) % 7);
  function art(seed, pal, note) {
    const sd = String(seed);
    // crew cards: <studio>p<number>; the studio lead: lead<studio>
    const crew = sd.match(/^([a-z]+)p(\d+)$/), lead = sd.match(/^lead([a-z]+)$/);
    if (crew || lead) {
      const slug = (crew || lead)[1], k = crew ? +crew[2] : 0, n = FACES.length, idx = (slugOff(slug) + (lead ? 3 : k + 5)) % n, f = FACES[idx], lap = crew ? Math.floor(k / n) : 0;
      const zoom = f[3] + (lap ? 0.5 : 0) + (lead ? -0.6 : 0);
      return `<div class="art photo mono face"><img src="assets/photos/${f[0]}.jpg" alt="" loading="lazy" style="--ox:${f[1]}%;--oy:${f[2]}%;--s:${zoom};object-position:${f[1]}% ${f[2]}%"></div>`;
    }
    // everything else: a work photograph chosen from the seed (event gallery items are taken in order, so neighbours differ)
    const ord = sd.match(/^(live|gal|reel|film)(\d)$/), rit = sd.match(/^([a-z]+)r(\d)$/);
    let idx;
    if (ord) idx = ({ live: 0, gal: 5, reel: 9, film: 11 }[ord[1]] + +ord[2] * 3) % WORK.length;
    else if (rit) idx = (slugOff(rit[1]) * 3 + +rit[2] * 2 + 1) % WORK.length;
    else idx = hashOf(sd) % WORK.length;
    const pos = ["50% 40%", "35% 50%", "65% 45%", "50% 60%"][hashOf(sd + "x") % 4];
    return `<div class="art photo mono"><img src="assets/${WORK[idx]}.jpg" alt="" loading="lazy" style="object-position:${pos}"></div>`;
  }
  window.SFart = art;
  const cart = (c, seed, note = false, n = 0) => {
    if (!SF.useCaseImages) return art(seed, c.pal, note);
    return `<div class="art photo" style="--tint:${c.pal[1]}"><img src="assets/cases/${c.slug}${n ? "-" + n : ""}.jpg" alt="" loading="lazy" data-fb="${seed}|${c.pal.join(",")}|${note ? 1 : 0}"></div>`;
  };
  document.addEventListener("error", e => {
    const t = e.target;
    if (t && t.tagName === "IMG" && t.dataset.fb) { const [s, p, n] = t.dataset.fb.split("|"); t.parentNode.outerHTML = art(s, p.split(","), n === "1"); }
  }, true);
  const studioBy = slug => SF.studios.find(s => s.slug === slug);
  const caseBy = slug => SF.cases.find(c => c.slug === slug);
  const caseHref = c => `case.html?c=${c.slug}`;
  const studioHref = s => `about.html#studio-${s.slug}`;   // the separate studio pages are gone: each studio now has its place in About

  /* ---------- chrome ---------- */
  /* the menu, as in the IA of 16 Dec: Home, About, Work, Service catalogue, Crafts, News & events. How we work is shelved: the page is still in the folder, nothing links to it. */
  const links = [["about.html", "About", "about"], ["work.html", "Work", "work"], ["services.html", "Services", "services"], ["service-catalogue.html", "Service catalogue", "service"], ["skills.html", "Crafts", "skills"], ["news.html", "News & events", "news"]];
  const navKey = { case: "work", event: "news", article: "news" }[page] || page;
  const cur = k => (k === navKey ? ' aria-current="page"' : "");
  document.body.insertAdjacentHTML("afterbegin", `
    <a class="skip" href="#main">Skip to content</a>
    <header class="header ${page === "home" ? "hide" : ""}" id="hdr"><div class="bar">
      <nav class="nav" aria-label="Main"><a class="nav-logo" href="index.html" aria-label="Studiofy, home"><img src="assets/logo-word-${page === "home" ? "lime.svg?v=1" : "white.png?v=4"}" alt="Studiofy" width="79" height="20"></a>${links.map(l => `<a href="${l[0]}"${cur(l[2])}>${l[1]}</a>`).join("")}</nav>
      <button class="menu-btn" id="menuBtn" aria-expanded="false" aria-controls="mmenu">Menu</button>
    </div></header>
    <div class="mobile-menu" id="mmenu" aria-hidden="true">
      <nav aria-label="Mobile">${links.map(l => `<a class="big" href="${l[0]}"${cur(l[2])}>${l[1]}</a>`).join("")}</nav>
      <p class="small">Studiofy · Deloitte India</p>
    </div>`);
  const mm = $("#mmenu"), mb = $("#menuBtn");
  mb.addEventListener("click", () => { const o = !mm.classList.contains("open"); mm.classList.toggle("open", o); mb.setAttribute("aria-expanded", o); mb.textContent = o ? "Close" : "Menu"; mm.setAttribute("aria-hidden", !o); document.body.classList.toggle("lock", o); });

  /* ---------- case studies open in a pop-up on the page you are on (home, work, news...) instead of taking you to another page ---------- */
  if (embed) {
    /* inside the pop-up: other case studies stay in the pop-up, every other link leaves it and opens in the page behind */
    document.addEventListener("click", e => {
      const a = e.target.closest && e.target.closest("a[href]"); if (!a || a.hasAttribute("download") || e.metaKey || e.ctrlKey || e.shiftKey) return;
      let u; try { u = new URL(a.href, location.href); } catch (er) { return; }
      if (u.origin !== location.origin) return;
      if (/case\.html$/.test(u.pathname)) { u.searchParams.set("embed", "1"); a.href = u.href; return; }
      if (a.getAttribute("href").charAt(0) === "#") return;
      e.preventDefault(); e.stopImmediatePropagation(); try { window.top.location.href = u.href; } catch (er) { location.href = u.href; }
    }, true);
  } else if (page !== "case") {
    let modal = null, opener = null, prevOverflow = "";
    /* on Home the logo takes you back to the top (no reload, so the page never sticks halfway) */
    if (page === "home") document.addEventListener("click", e => { const a = e.target.closest(".nav-logo, .footer a[href='index.html']"); if (!a) return; e.preventDefault(); scrollTo({ top: 0, behavior: Math.abs(scrollY) > innerHeight * 6 ? "auto" : "smooth" }); });
    const inertSel = ["#main", "#hdr", ".footer", ".reel-chip", "#mmenu"];
    const setInert = on => inertSel.forEach(q => $$(q).forEach(n => { if (on) n.setAttribute("inert", ""); else n.removeAttribute("inert"); }));
    const finish = () => {
      if (!modal) return; const m = modal; modal = null; m.classList.remove("in");
      setTimeout(() => m.remove(), 320);
      document.documentElement.style.overflow = prevOverflow; document.body.classList.remove("lock"); setInert(false);
      if (opener && opener.focus) { try { opener.focus({ preventScroll: true }); } catch (er) {} }
    };
    const close = () => { if (!modal) return; if (history.state && history.state.sfCase) history.back(); else finish(); };
    const open = (slug, from) => {
      if (modal) return;
      opener = from;
      modal = document.createElement("div"); modal.className = "cs-modal"; modal.setAttribute("role", "dialog"); modal.setAttribute("aria-modal", "true"); modal.setAttribute("aria-label", "Case study");
      modal.innerHTML = `<div class="cs-sheet"><iframe class="cs-frame" title="Case study" src="case.html?c=${encodeURIComponent(slug)}&embed=1"></iframe></div>
        <button type="button" class="cs-close" aria-label="Close case study"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
      document.body.appendChild(modal);
      prevOverflow = document.documentElement.style.overflow; document.documentElement.style.overflow = "hidden"; document.body.classList.add("lock"); setInert(true);
      const fr = $(".cs-frame", modal), btnX = $(".cs-close", modal);
      fr.addEventListener("load", () => modal && modal.classList.add("ready"));
      btnX.addEventListener("click", close);
      modal.addEventListener("click", e => { if (e.target === modal) close(); });
      requestAnimationFrame(() => { if (modal) modal.classList.add("in"); btnX.focus({ preventScroll: true }); });
      try { history.pushState({ sfCase: slug }, "", "#case-" + slug); } catch (er) {}
    };
    document.addEventListener("keydown", e => { if (e.key === "Escape" && modal) { e.preventDefault(); close(); } });
    addEventListener("popstate", () => { if (modal && !(history.state && history.state.sfCase)) finish(); });
    document.addEventListener("click", e => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest && e.target.closest('a[href*="case.html"]'); if (!a) return;
      let u; try { u = new URL(a.href, location.href); } catch (er) { return; }
      if (u.origin !== location.origin || !/case\.html$/.test(u.pathname) || !u.searchParams.get("c")) return;
      e.preventDefault(); e.stopImmediatePropagation(); open(u.searchParams.get("c"), a);
    });
  }

  /* the footer's toy: little ink shapes (and the fy mark) roll and hop along the bottom of the green box, forever */
  const fStat = (re, dflt) => { const r = ((window.SF && SF.stats) || []).find(x => re.test(x[1])); return r ? r[0] : dflt; };
  const FOOT_TOYS = [
    '<i class="fp c"></i>', '<i class="fp q"></i>', '<i class="fp t"></i>',
    '<i class="fp fy"><svg viewBox="18 28 78 62"><path d="M36.1738 30C47.3597 30 52.1885 36.287 52.1885 43.3174V52.7812H42.4512V44.1279C42.4511 40.0046 40.5195 37.6387 36.335 37.6387C32.07 37.6388 30.2998 40.0726 30.2998 44.2637V57.9189H58.3496V38.9902H68.8115V59.2705C68.8115 63.3939 71.0645 65.4891 75.4902 65.4893C80.2382 65.4893 83.5381 62.8533 83.5381 59.2705V38.9902H94V73.1279C94 82.5242 85.9522 88 75.8125 88C64.2245 88 58.3498 82.66 58.3496 74.0752H68.0869C68.0871 77.9956 70.8232 80.4286 76.2949 80.4287C80.0771 80.4287 83.538 77.6576 83.5381 73.2637V67.8555C82.0896 70.8298 77.7439 72.5879 72.835 72.5879C65.9957 72.5879 60.5811 69.3658 58.8965 64.1377H30.2998V73.1289H19.999V43.3848C19.999 36.2193 24.5859 30.0001 36.1738 30Z"/></svg></i>',
    '<i class="fp c s"></i>', '<i class="fp q s"></i>', '<i class="fp am">&amp;</i>'
  ].map((h, i, a) => h.replace('<i class="fp', `<i style="--i:${i};--n:${a.length}" class="fp`)).join("");
  const slot = $("#site-footer");
  if (slot) slot.outerHTML = `
    <footer class="footer">
      <div class="footer-panel">
        <div class="stack foot-about" style="--gap:1.2rem"><img class="foot-logo" src="assets/logo-word-black.png?v=4" alt="Studiofy" width="197" height="50">
          <p class="fine">Studiofy is the design studio inside Deloitte India: ${fStat(/designer/, "247")} designers in ${fStat(/studio/, "7")} studios, working as one team, from the first interview to the last pixel.</p>
          <div class="foot-more"><a href="about.html">What is Studiofy <span aria-hidden="true">→</span></a><a href="service-catalogue.html">What we do <span aria-hidden="true">→</span></a></div></div>
        <nav aria-label="Footer">${links.map(l => `<a href="${l[0]}">${l[1]}.</a>`).join("")}</nav>
      </div>
      <div class="footer-bottom"><span>© Studiofy · Deloitte India. Draft.</span><span>A studio inside Deloitte India.</span></div>
    </footer>`;

  /* studio-road rail (Route 66 pattern) */
  if (page === "studio") {
    const cs = qs.get("s");
    document.body.insertAdjacentHTML("beforeend", `<nav class="rail" aria-label="Studios">${SF.studios.map(s => `<a href="${studioHref(s)}" data-stop="${s.slug}" class="${s.slug === cs ? "on" : ""}"><i></i><span>${String(s.n).padStart(2, "0")} ${esc(s.name)}</span></a>`).join("")}</nav>`);
  }

  /* The site's own dropdown. Any <select> handed to this is hidden and driven by a pill button and a glass list that match the menu,
     so no browser-default dropdown shows anywhere. The <select> stays underneath as the value, and still fires "change". */
  const dsSelect = sel => {
    if (!sel || sel.dataset.ds) return; sel.dataset.ds = "1";
    const opts = [...sel.options], wrap = document.createElement("div"); wrap.className = "dd";
    wrap.innerHTML = `<button type="button" class="dd-btn" aria-haspopup="listbox" aria-expanded="false"><span></span><svg width="12" height="8" viewBox="0 0 12 8" fill="none" stroke="currentColor" aria-hidden="true"><path d="m1 1 5 5 5-5"/></svg></button><ul class="dd-list" role="listbox" tabindex="-1" aria-label="${esc(sel.getAttribute("aria-label") || "")}">${opts.map((o, i) => `<li role="option" data-i="${i}">${esc(o.textContent)}</li>`).join("")}</ul>`;
    sel.hidden = true; sel.after(wrap);
    const btn = $(".dd-btn", wrap), lab = $("span", btn), list = $(".dd-list", wrap), items = $$("li", list);
    let hot = 0;
    const paint = () => { lab.textContent = opts[sel.selectedIndex].textContent; items.forEach((li, i) => { li.setAttribute("aria-selected", String(i === sel.selectedIndex)); li.classList.toggle("hot", i === hot); }); wrap.classList.toggle("has", sel.selectedIndex > 0); };
    const open = v => { wrap.classList.toggle("open", v); btn.setAttribute("aria-expanded", String(v)); if (v) { hot = sel.selectedIndex; paint(); } };
    const choose = i => { sel.selectedIndex = i; sel.dispatchEvent(new Event("change", { bubbles: true })); open(false); paint(); btn.focus(); };
    btn.addEventListener("click", () => open(!wrap.classList.contains("open")));
    items.forEach((li, i) => { li.addEventListener("click", () => choose(i)); li.addEventListener("pointerenter", () => { hot = i; paint(); }); });
    wrap.addEventListener("keydown", e => {
      const isOpen = wrap.classList.contains("open");
      if (e.key === "Escape" && isOpen) { e.preventDefault(); open(false); btn.focus(); }
      else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (!isOpen) open(true); else { hot = (hot + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length; paint(); } }
      else if ((e.key === "Enter" || e.key === " ") && isOpen) { e.preventDefault(); choose(hot); }
    });
    document.addEventListener("pointerdown", e => { if (!wrap.contains(e.target)) open(false); });
    paint();
  };

  /* ---------- renderers ---------- */
  const R = {};
  const stopsHTML = () => SF.studios.map(s => `
    <a class="stop" href="${studioHref(s)}" data-stop="${s.slug}">
      <div class="city" data-reveal>${esc(s.name)}</div>
      <div class="meta" data-reveal style="--d:1"><span class="tag">Studio ${String(s.n).padStart(2, "0")}</span><span class="small"><span class="di" data-ico="users"></span>${s.count} designers</span></div>
      <p class="line" data-reveal style="--d:2">${esc(s.line)}</p>
      <span class="go">${I.arrow}</span>
    </a>`).join("");
  const roadHTML = () => `<div class="road" id="road">
    <div class="road-rail" aria-hidden="true"><ol>${SF.studios.map(s => `<li data-stop="${s.slug}"><a href="${studioHref(s)}" tabindex="-1"><i></i>${String(s.n).padStart(2, "0")} ${esc(s.name)}</a></li>`).join("")}</ol></div>
    <div class="stops">${stopsHTML()}</div></div>`;
  R.roadList = el => { el.innerHTML = roadHTML(); };
  R.road = el => {
    const M = window.SF_INDIA, st = SF.studios, n = st.length;
    if (!M) { el.innerHTML = roadHTML(); return; }
    const NS = "http://www.w3.org/2000/svg";
    const LBL = { mumbai: [-30, 5, "end"], pune: [24, 30, "start"], bengaluru: [-30, 6, "end"], hyderabad: [28, 5, "start"], chennai: [28, 8, "start"], kolkata: [30, 5, "start"], gurugram: [-30, 5, "end"] };
    const SIDE = { mumbai: "L", pune: "L", bengaluru: "L", hyderabad: "R", chennai: "R", kolkata: "R", gurugram: "L" };
    const P = st.map(s => M.cities[s.slug]);
    const at = i => P[Math.max(0, Math.min(n - 1, i))];
    const f = v => v.toFixed(1);
    const legs = [];
    for (let k = 0; k < n - 1; k++) {
      const p0 = at(k - 1), p1 = at(k), p2 = at(k + 1), p3 = at(k + 2);
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      legs.push(`C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(p2[0])},${f(p2[1])}`);
    }
    const routeD = `M${f(P[0][0])},${f(P[0][1])} ` + legs.join(" ");
    const cumDesigners = []; st.reduce((acc, s, i) => (cumDesigners[i] = acc + s.count, acc + s.count), 0);
    const num = i => String(i + 1).padStart(2, "0");
    el.innerHTML = `
    <section class="trip" id="trip" style="--n:${n}" aria-label="The studios, from Mumbai to Gurugram">
      <div class="trip-sticky">
        <div class="trip-words" aria-hidden="true">${st.map((s, i) => `<span class="trip-word" data-i="${i}">${esc(s.name)}</span>`).join("")}</div>
        <div class="trip-stage">
          <svg viewBox="0 0 ${M.w} ${M.h}" role="img" aria-label="Map of India with the route through the studios">
            <defs><pattern id="tripDots" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.05" fill="rgba(198,243,30,.32)"/></pattern></defs>
            <g class="india"><path class="land" d="${M.d}"/><path class="land-dots" d="${M.d}" fill="url(#tripDots)"/></g>
            <path class="route-base" d="${routeD}"/>
            <path class="route-fill" d="${routeD}"/>
            ${st.map((s, i) => { const l = LBL[s.slug] || [16, 5, "start"]; return `<g class="city" data-i="${i}" transform="translate(${f(P[i][0])} ${f(P[i][1])})" tabindex="0" role="button" aria-label="${esc(s.name)}"><circle class="pulse" r="11"/><circle class="ring" r="8"/><circle class="dot" r="3.4"/></g>`; }).join("")}
            <g class="trip-car"><g class="car-in"><rect x="-19" y="-19" width="38" height="38" rx="10"/><circle r="6" fill="#0b0b0a"/></g></g>
          </svg>
        </div>
        <i class="trip-lead" aria-hidden="true"></i>
        <div class="trip-call" aria-live="polite">
          ${st.map((s, i) => `<a class="trip-card" data-i="${i}" href="${studioHref(s)}" aria-label="${esc(s.name)} studio" tabindex="-1">${SF.logos && SF.logos[s.slug] ? `<img class="trip-logo" src="${SF.logos[s.slug]}" alt="${esc(s.name)} studio logo">` : `<h3 class="trip-city">${esc(s.name)}</h3>`}<i class="trip-glow" aria-hidden="true"></i></a>`).join("")}
        </div>
        <div class="trip-bar">
          <div class="trip-count"><b id="tripN">000</b><small>designers met</small></div>
          <span class="trip-hint">Scroll to drive</span>
        </div>
      </div>
    </section>`;
    const trip = $("#trip", el), sticky = $(".trip-sticky", el), stage = $(".trip-stage", el), svg = $("svg", el), base = $(".route-base", el), fill = $(".route-fill", el), car = $(".trip-car", el), carIn = $(".car-in", el), counter = $("#tripN", el), call = $(".trip-call", el), lead = $(".trip-lead", el);
    const total = base.getTotalLength(), cum = [0];
    for (let k = 0; k < n - 1; k++) { const lp = document.createElementNS(NS, "path"); lp.setAttribute("d", `M${f(P[k][0])},${f(P[k][1])} ${legs[k]}`); svg.appendChild(lp); cum.push(cum[k] + lp.getTotalLength()); lp.remove(); }
    fill.style.strokeDasharray = total; fill.style.strokeDashoffset = total;
    const smooth = x => x * x * (3 - 2 * x);
    let active = -1, raf = 0;
    const isMobile = () => innerWidth <= 860;

    /* callout follows the active city and is tied to it by a leader line */
    function placeCall() {
      if (active < 0) return;
      if (isMobile()) { call.style.transform = ""; lead.style.display = "none"; return; }
      lead.style.display = "";
      const sr = sticky.getBoundingClientRect(), ring = $(`.city[data-i="${active}"] .ring`, el).getBoundingClientRect();
      const cx = ring.left + ring.width / 2 - sr.left, cy = ring.top + ring.height / 2 - sr.top;
      const cw = call.offsetWidth, ch = call.offsetHeight, side = SIDE[st[active].slug] || "L";
      let x = side === "L" ? Math.max(24, cx - cw - 120) : Math.min(sr.width - cw - 24, cx + 120);
      const y = clamp(cy - ch / 2, 84, sr.height - ch - 120);
      call.style.transform = `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px)`;
      const ax = side === "L" ? x + cw : x, ay = clamp(cy, y + 24, y + ch - 24);
      const dx = ax - cx, dy = ay - cy, len = Math.hypot(dx, dy), ang = Math.atan2(dy, dx) * 180 / Math.PI;
      lead.style.left = cx.toFixed(0) + "px"; lead.style.top = cy.toFixed(0) + "px"; lead.style.width = len.toFixed(0) + "px"; lead.style.transform = `rotate(${ang.toFixed(1)}deg)`;
    }

    const words = $$(".trip-word", el); words.forEach(w => { w.style.transition = "none"; });
    let cur = -1, tgt = 0, loopRaf = 0, lastT = 0;
    /* scroll only sets where we want to be; the loop eases the journey towards it, so wheel clicks never jerk the car */
    function update() {
      raf = 0;
      const r = trip.getBoundingClientRect(), vh = innerHeight;
      tgt = clamp(-r.top / Math.max(1, r.height - vh));
      document.body.classList.toggle("in-trip", r.top <= 0 && r.bottom >= vh);
      if (cur < 0) cur = tgt;
      if (!loopRaf) { lastT = performance.now(); loopRaf = requestAnimationFrame(loop); }
    }
    function loop(now) {
      loopRaf = 0;
      const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016); lastT = now;
      cur += (tgt - cur) * (reduce ? 1 : 1 - Math.exp(-dt * 5.5));
      if (Math.abs(tgt - cur) < 0.00008) cur = tgt;
      render(cur);
      if (cur !== tgt) loopRaf = requestAnimationFrame(loop);
    }
    function render(p) {
      const u = p * (n - 1), k = Math.min(n - 2, Math.floor(u)), t = u - k, s = smooth(clamp((t - 0.1) / 0.8));
      const dist = cum[k] + (cum[k + 1] - cum[k]) * s, pt = base.getPointAtLength(dist);
      car.setAttribute("transform", `translate(${f(pt.x)} ${f(pt.y)})`);
      fill.style.strokeDashoffset = total - dist;
      carIn.classList.toggle("moving", s > 0.02 && s < 0.98);
      counter.textContent = String(Math.round(cumDesigners[k] + (cumDesigners[k + 1] - cumDesigners[k]) * s)).padStart(3, "0");
      /* the big outlined name rises in and lifts away with the car, never switching on a threshold */
      const pos = k + s;
      words.forEach((w, i) => { const d = i - pos, wgt = smooth(clamp(1 - Math.abs(d) / 0.85)); w.style.opacity = wgt.toFixed(3); w.style.transform = `translateY(${(d * 36).toFixed(2)}%) scale(${(0.96 + 0.04 * wgt).toFixed(4)})`; });
      const a = s < 0.5 ? k : k + 1;
      if (a !== active) {
        active = a;
        $$(".trip-card", el).forEach(c => { const on = +c.dataset.i === a; c.classList.toggle("on", on); c.tabIndex = on ? 0 : -1; });
        $$(".city", el).forEach(c => { const i = +c.dataset.i; c.classList.toggle("on", i === a); c.classList.toggle("past", i < a); });
        placeCall();
      }
    }
    const req = () => { if (!raf) raf = requestAnimationFrame(update); };
    addEventListener("scroll", req, { passive: true });
    addEventListener("resize", () => { req(); requestAnimationFrame(placeCall); });

    /* the map floats and tilts toward the pointer */
    if (!reduce && matchMedia("(pointer:fine)").matches) {
      let tx = 0, ty = 0, cxn = 0, cyn = 0, ticking = false;
      sticky.addEventListener("pointermove", e => { const b = sticky.getBoundingClientRect(); tx = (e.clientX - b.left) / b.width * 2 - 1; ty = (e.clientY - b.top) / b.height * 2 - 1; if (!ticking) { ticking = true; requestAnimationFrame(tilt); } });
      function tilt() {
        cxn += (tx - cxn) * 0.12; cyn += (ty - cyn) * 0.12;
        stage.style.setProperty("--rx", (14 - cyn * 4).toFixed(2) + "deg"); stage.style.setProperty("--rz", (-4 + cxn * 4).toFixed(2) + "deg");
        placeCall();
        if (Math.abs(tx - cxn) > 0.003 || Math.abs(ty - cyn) > 0.003) requestAnimationFrame(tilt); else ticking = false;
      }
    }
    /* hover: the card tips toward the pointer and a lime glow follows it */
    if (!reduce && matchMedia("(pointer:fine)").matches) $$(".trip-card", el).forEach(c => {
      c.addEventListener("pointermove", e => { const b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height; c.style.setProperty("--ry", ((x - 0.5) * 18).toFixed(1) + "deg"); c.style.setProperty("--rx", ((0.5 - y) * 14).toFixed(1) + "deg"); c.style.setProperty("--gx", (x * 100).toFixed(0) + "%"); c.style.setProperty("--gy", (y * 100).toFixed(0) + "%"); });
      c.addEventListener("pointerleave", () => { c.style.setProperty("--ry", "0deg"); c.style.setProperty("--rx", "0deg"); });
    });
    const go = i => { const y = trip.getBoundingClientRect().top + scrollY + (i / (n - 1)) * (trip.offsetHeight - innerHeight); scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" }); };
    $$(".city", el).forEach(c => { c.addEventListener("click", () => go(+c.dataset.i)); c.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(+c.dataset.i); } }); });
    requestAnimationFrame(update);
  };

  /* ---------- Numbers: a pinned scroll story. 240 dots (one per designer) regroup for each statistic ---------- */
  R.statStory = el => {
    /* the metrics come from SF.stats, shown from the largest number to the smallest; nothing about them is typed in here */
    const parse = v => { const m = String(v).match(/^([\d,.]+)\s*(.*)$/); const k = m && /^k/i.test(m[2]) ? 1e3 : m && /^m/i.test(m[2]) ? 1e6 : 1; const num = m ? parseFloat(m[1].replace(/,/g, "")) * k : 0; return { v: num, suf: m ? m[2] : "", comma: !!(m && m[1].includes(",")) }; };
    const stats = [...SF.stats].map(x => ({ raw: x, ...parse(x[0]) })), n = stats.length;   // shown in the order set at /admin, ending on the studios before "1 connected studio"
    /* the closing stop: after the last metric the circles become one circle, and the answer is one connected studio (the number of cities comes from the studios list) */
    const cityWord = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][SF.studios.length] || String(SF.studios.length);
    const FELT = { lime: null, fur: null, mesh: null };
    { const im = new Image(); im.onload = () => { FELT.mesh = im; dispatchEvent(new Event("resize")); }; im.src = "assets/felt-mesh.webp?v=1"; }
    [["lime", "assets/felt-lime.webp?v=2"], ["fur", "assets/felt-fur.webp"]].forEach(([k, src]) => { const im = new Image(); im.onload = () => { const pc = document.createElement("canvas"); pc.width = pc.height = 360; pc.getContext("2d").drawImage(im, 0, 0, 360, 360); FELT[k] = ctx.createPattern(pc, "repeat"); dispatchEvent(new Event("resize")); }; im.src = src; });
    const LOGO_MARK = new Path2D("M403.928 6.61133C423.479 6.61133 431.919 19.6928 431.919 34.3213V54.0127H414.899V36.0088C414.899 27.4286 411.523 22.5059 404.209 22.5059C396.754 22.506 393.66 27.5693 393.66 36.29V64.7031H442.688V25.3184H460.974V67.5166C460.974 76.0965 464.912 80.457 472.648 80.457C480.947 80.457 486.714 74.9713 486.714 67.5166V25.3184H505V96.3516C505 115.903 490.934 127.296 473.211 127.296C452.956 127.296 442.688 116.184 442.688 98.3203H459.708C459.708 106.478 464.49 111.542 474.055 111.542C480.666 111.542 486.714 105.776 486.714 96.6328V85.3799C484.182 91.5688 476.587 95.2255 468.007 95.2256C456.053 95.2256 446.589 88.5221 443.645 77.6436H393.66V96.3516H375.655V34.4619C375.655 19.5521 383.673 6.61138 403.928 6.61133ZM31.6484 23.4902C51.6217 23.4903 60.6237 31.3668 61.6084 46.2764H44.0264C43.0417 39.5251 39.3844 37.1339 31.0859 37.1338C24.1939 37.1338 20.2552 38.8216 20.2549 42.9004C20.2549 46.9795 24.0529 48.6675 31.5078 50.7773C39.3847 53.0279 46.8396 54.5757 52.1846 56.6855C59.4987 59.6394 63.5781 64.4217 63.5781 73.4238C63.5781 87.771 53.0282 96.3516 33.3359 96.3516C12.0967 96.3515 0.281467 86.3645 0 72.2988H18.8486C18.8488 78.7689 24.334 82.5664 33.1953 82.5664C39.6656 82.5664 45.4326 80.597 45.4326 75.3926C45.4323 70.4699 40.2278 68.9231 34.3203 67.5166C22.6461 64.7035 16.1759 62.734 11.2529 59.6396C4.78271 55.5606 2.53228 50.2153 2.53223 44.0264C2.53223 32.3517 10.5496 23.4902 31.6484 23.4902ZM85.917 25.3184H149.935V68.0791C149.935 76.7998 153.873 81.0195 161.609 81.0195C170.893 81.0194 175.815 74.4084 175.815 65.2656V25.3184H193.961V94.5225H176.66V84.8174C171.878 92.6943 164.703 96.3516 155.139 96.3516C141.354 96.3514 131.648 86.0827 131.648 70.8916V38.2598H85.917V66.6719C85.917 75.3927 89.0119 80.457 96.4668 80.457C103.781 80.457 107.156 75.534 107.156 66.9541V48.9492H124.177V68.6416C124.177 83.2701 115.737 96.3515 96.1855 96.3516C75.9307 96.3516 67.9131 83.4108 67.9131 68.501V6.61133H85.917V25.3184ZM267.525 94.5225H249.943L249.803 86.083C245.442 93.1159 238.972 96.3515 230.532 96.3516C213.091 96.3516 200.571 82.5669 200.571 59.2178C200.571 38.2598 211.121 23.4905 228.984 23.4902C237.564 23.4902 244.316 27.0064 249.521 34.3203V0H267.525V94.5225ZM336.704 23.4902C358.366 23.4902 371.869 37.8375 371.869 59.9209C371.869 81.8635 358.225 96.3516 336.704 96.3516C314.339 96.3516 301.117 81.4415 301.117 59.9209C301.117 37.9781 314.761 23.4902 336.704 23.4902ZM294.312 94.5225H276.026V25.3184H294.312V94.5225ZM234.893 39.1035C224.203 39.1035 219.139 46.2769 219.139 60.4834C219.139 72.8613 225.609 81.4414 234.752 81.4414C243.473 81.4413 250.225 73.283 250.225 61.6084C250.225 46.5581 245.02 39.1036 234.893 39.1035ZM336.704 38.9629C325.592 38.9629 319.966 45.855 319.966 59.9209C319.966 73.9865 325.592 81.0195 336.704 81.0195C347.816 81.0195 353.442 73.9866 353.442 59.9209C353.442 45.855 347.816 38.9629 336.704 38.9629ZM294.312 17.0195H276.026V0H294.312V17.0195Z");   // the full Studiofy wordmark, 505 x 128
    const FY_MARK = new Path2D("M36.1738 30C47.3597 30 52.1885 36.287 52.1885 43.3174V52.7812H42.4512V44.1279C42.4511 40.0046 40.5195 37.6387 36.335 37.6387C32.07 37.6388 30.2998 40.0726 30.2998 44.2637V57.9189H58.3496V38.9902H68.8115V59.2705C68.8115 63.3939 71.0645 65.4891 75.4902 65.4893C80.2382 65.4893 83.5381 62.8533 83.5381 59.2705V38.9902H94V73.1279C94 82.5242 85.9522 88 75.8125 88C64.2245 88 58.3498 82.66 58.3496 74.0752H68.0869C68.0871 77.9956 70.8232 80.4286 76.2949 80.4287C80.0771 80.4287 83.538 77.6576 83.5381 73.2637V67.8555C82.0896 70.8298 77.7439 72.5879 72.835 72.5879C65.9957 72.5879 60.5811 69.3658 58.8965 64.1377H30.2998V73.1289H19.999V43.3848C19.999 36.2193 24.5859 30.0001 36.1738 30Z");
    const FIN = { num: "1", label: "connected studio", note: "" }, U = n + 1;   // the seven studios were just counted, so no city line here
    /* the second design ("List"): every number stays in one fixed column; the one being read turns dark and its label slides in beside it */
    const rowsL = [...stats.map(s => ({ num: s.raw[0], lab: s.raw[1] })), { num: FIN.num, lab: FIN.note ? `${FIN.label}, ${FIN.note.charAt(0).toLowerCase() + FIN.note.slice(1)}` : FIN.label }];
    el.innerHTML = `
    <div class="stat-story" id="statStory" style="--n:${U}" data-view="dots">
      <div class="stat-sticky">
        <div class="stat-head"><p class="stat-chip" aria-hidden="true"><i></i>The studio, counted</p><h2 class="stat-title split" aria-hidden="true">The studio, counted.</h2><p class="stat-sub" aria-hidden="true">Big enough to take on anything. Small enough to know who's on your project.</p></div>
        <div class="stat-readout" aria-hidden="true"><div class="stat-num" id="statNum">${esc(stats[0].raw[0])}</div><p class="stat-label" id="statLabel">${esc(stats[0].raw[1])}</p><p class="stat-note" id="statNote"></p></div>
        <div class="stat-ticks" aria-hidden="true">${stats.map((s, i) => `<button type="button" tabindex="-1" data-i="${i}" aria-label="Show: ${esc(s.raw[1])}"></button>`).join("")}<button type="button" tabindex="-1" data-i="${n}" aria-label="Show: ${esc(FIN.label)}"></button></div>
        ${SF.statsNote ? `<p class="stat-when">${esc(SF.statsNote)}</p>` : ""}<div class="stat-field"><canvas id="statCanvas" aria-hidden="true"></canvas></div>
        <div class="stat-list" aria-hidden="true">
          <div class="sl-wrap">
            <div class="sl-nums">${rowsL.map((r, i) => `<div class="sl-row" data-i="${i}"><span>${esc(r.num)}</span></div>`).join("")}</div>
            <div class="sl-labs">${rowsL.map((r, i) => `<p class="sl-lab" data-i="${i}">${r.lab.split(" ").map((w, k) => `<span class="sl-w"><span style="--k:${k}">${esc(w)}</span></span>`).join(" ")}</p>`).join("")}</div>
          </div>
        </div>
        <div class="stat-canvas" aria-hidden="true">
          <div class="sc-win">
            <div class="sc-bar"><i></i><i></i><i></i><span>Numbers · Canvas</span><em class="sc-pres" id="scPres"></em></div>
            <div class="sc-art" id="scArt"><div class="sc-world" id="scWorld"></div><span class="sc-zoom" id="scZoom">100%</span><div class="sc-toast" id="scToast">Grouped <span id="scLayers"></span> layers <kbd>⌘ G</kbd></div></div>
            <aside class="tk-ins sc-ins" id="scIns"></aside>
          </div>
        </div>
      </div>
    </div>
    <div class="stat-static">
      <h2 class="display" style="font-size:clamp(3rem,9vw,9.6rem)">The studio, counted.</h2>
      <p class="lede" style="color:var(--ink);margin:18px 0 36px">Big enough to take on anything. Small enough to know who's on your project.</p>${SF.statsNote ? `<p class="stat-when" style="margin-top:10px;font-size:0.9rem;opacity:.6">${esc(SF.statsNote)}</p>` : ""}
      <div class="numgrid">${stats.map(s => `<div><div class="num">${esc(s.raw[0])}</div><p class="label">${esc(s.raw[1])}</p></div>`).join("")}<div><div class="num">${FIN.num}</div><p class="label">${esc(FIN.label)}${FIN.note ? ". " + esc(FIN.note) : ""}.</p></div></div>
    </div>`;
    if (reduce) return;
    const root = $("#statStory", el), cv = $("#statCanvas", el), ctx = cv.getContext("2d"), numEl = $("#statNum", el), labEl = $("#statLabel", el), noteEl = $("#statNote", el), ticks = $$(".stat-ticks button", el);
    const TAU = Math.PI * 2, GOLD = 2.39996323, INK = "rgb(11,11,10)";
    const soft = x => x * x * x * (x * (x * 6 - 15) + 10);               // soft start and finish
    const lerp = (a, b, t) => a + (b - a) * t;
    const vmin = Math.max(1, Math.min(...stats.map(s => s.v))), vmax = Math.max(vmin * 1.0001, ...stats.map(s => s.v));

    /* ONE dot composition, fixed on the right, always a circle. Its circles sit on a sunflower spiral, which fills a disc evenly whatever the count.
       The count for each metric follows the metric: log-scaled from the smallest number (that many circles) up to a ceiling the screen can draw. */
    let W = 0, H = 0, dpr = 1, R = 100, cap = 800, Ni = stats.map(() => 7);
    const sizeUp = () => {
      const r = cv.parentElement.getBoundingClientRect(); W = Math.max(10, r.width); H = Math.max(10, r.height); dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      R = Math.min(W, H) * 0.37;   // 20 Dec: the circle is a fifth smaller
      cap = Math.max(500, Math.min(6500, Math.round(Math.PI * R * R / 52)));
      Ni = stats.map(s => Math.max(1, Math.round(vmin * Math.pow(cap / vmin, Math.log(s.v / vmin) / Math.log(vmax / vmin)))));
      Ni[n - 1] = SF.studios.length + 1;                                         // the last count is the empty green circle and one black circle for each studio
    };

    const logo = new Image(); logo.src = "assets/logo-word-black.png?v=4"; logo.onload = () => render(cur);
    const INKc = [11, 11, 10], LIME = [198, 243, 30];
    /* When the count reaches the last stop, the green circle in the middle stays empty and each of the seven black circles round it holds one studio's logo. The logos are black artwork,
       so a white copy (made here once) goes on the dark circles. A studio with no logo yet holds the Studiofy mark. */
    const mkLogo = src => {
      const o = { ok: false, k: new Image(), w: null, nw: 1, nh: 1 };
      o.k.onload = () => { o.nw = o.k.naturalWidth || 1; o.nh = o.k.naturalHeight || 1; const c = document.createElement("canvas"); c.width = o.nw; c.height = o.nh; const g = c.getContext("2d"); g.drawImage(o.k, 0, 0, o.nw, o.nh); g.globalCompositeOperation = "source-in"; g.fillStyle = "#fff"; g.fillRect(0, 0, o.nw, o.nh); o.w = c; o.ok = true; render(cur); };
      o.k.src = src; return o;
    };
    const STUDIO_LOGOS = SF.studios.map(s => mkLogo((SF.logos && SF.logos[s.slug]) || "assets/studio-logos/kolkata-k.png"));
    /* each logo circle is also a real link to that studio (placed over the canvas while the logos show), so it can be clicked, tabbed to and read out */
    const lgBox = document.createElement("div"); lgBox.className = "stat-lgs"; cv.parentElement.appendChild(lgBox);
    const LGA = SF.studios.map(s => { const a = document.createElement("a"); a.className = "sl-link"; a.href = `about.html#studio-${s.slug}`; a.setAttribute("aria-label", `${s.name} studio`); a.tabIndex = -1; lgBox.appendChild(a); return a; });
    let lgHover = -1, lgLive = false;
    LGA.forEach((a, j) => { const on = v => () => { if (lgHover !== (v ? j : -1)) { lgHover = v ? j : -1; render(cur); } }; a.addEventListener("pointerenter", on(true)); a.addEventListener("pointerleave", on(false)); a.addEventListener("focus", on(true)); a.addEventListener("blur", on(false)); });
    const setLinks = (spots, rd, show) => {
      if (show !== lgLive) { lgLive = show; LGA.forEach(a => { a.style.pointerEvents = show ? "auto" : "none"; a.tabIndex = show ? 0 : -1; }); if (!show) lgHover = -1; }
      if (!show) return;
      LGA.forEach((a, j) => { const q = spots[j]; if (!q) return; a.style.left = (q[0] - rd).toFixed(1) + "px"; a.style.top = (q[1] - rd).toFixed(1) + "px"; a.style.width = a.style.height = (rd * 2).toFixed(1) + "px"; });
    };
    const placeLogo = (L, x, y, rd, alpha, onLime) => { if (!L.ok || alpha < 0.01) return; const sc = Math.min(rd * 1.28 / L.nw, rd * 1.0 / L.nh), w = L.nw * sc, h = L.nh * sc; ctx.globalAlpha = alpha; ctx.drawImage(onLime ? L.k : L.w, x - w / 2, y - h / 2, w, h); ctx.globalAlpha = 1; };
    /* The circles sit on a hexagonal grid, centred on the green one, so they are always evenly spaced and the same size, whatever the count.
       The grid is read shell by shell (the green circle, then the 6 round it, then the next ring out, and so on). Every shell that is complete is shown in full; the next one
       grows in, all of it together, so it is always symmetrical. The whole grid is scaled so the outside edge always touches the big circle, which makes the pattern breathe
       smoothly from one count to the next with nothing jumping, and a count of one is simply one circle as big as the big circle. */
    const SH = (() => {
      const pts = [], SQ = Math.sqrt(3) / 2, M = 48;
      for (let bb = -60; bb <= 60; bb++) for (let aa = -90; aa <= 90; aa++) { const x = aa + bb / 2, y = bb * SQ, r2 = x * x + y * y; if (r2 <= M * M) pts.push([x, y, r2]); }
      pts.sort((u, v) => u[2] - v[2]);
      const shells = [];
      for (const q of pts) { const last = shells[shells.length - 1]; if (last && Math.abs(q[2] - last.r2) < 1e-6) last.pts.push([q[0], q[1]]); else shells.push({ r2: q[2], r: Math.sqrt(q[2]), pts: [[q[0], q[1]]] }); }
      let c = 0; shells.forEach(sh => { c += sh.pts.length; sh.cum = c; });
      return shells;
    })();
    const RAD = 0.43;                                                            // circle radius as a share of the spacing: a thin, even gap between neighbours
    function hexLayout(N) {
      N = Math.max(1, Math.min(SH[SH.length - 2].cum - 1, N));
      let lo = 0, hi = SH.length - 2; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (SH[mid].cum <= N) lo = mid; else hi = mid - 1; }
      const m = lo, nx = SH[m + 1], f = (N - SH[m].cum) / nx.pts.length, q = soft(Math.max(0, Math.min(1, f))), d = nx.r - SH[m].r;
      const s = R / (SH[m].r + RAD + q * d), w = soft(Math.max(0, Math.min(1, (q - 0.1) / 0.55))) * Math.max(0, Math.min(1, 1 - (1 - q) * d / RAD));   // w: how far the next shell has grown in
      return { m, s, w, rd: RAD * s };
    }
    /* For small counts the circles stand evenly round the green one in a single ring, so a count of 9 really is nine circles: the green one and eight round it.
       The ring and the grid meet at 13 (the green circle and twelve round it): there the grid's inner six circles slide out to join the ring, so nothing jumps. */
    const NR = 13, CR = 1 / (((Math.sqrt(3) + RAD) / RAD - 1) * Math.sin(Math.PI / 12));
    function drawDots(Nc, merge, rot, fin, prog) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      const e = soft(merge), cx = W / 2, cy = H / 2, fe = soft(fin), k1 = 1 - e;
      ctx.fillStyle = `rgb(${INKc[0]},${INKc[1]},${INKc[2]})`; ctx.beginPath();
      let rd; const spots = [];
      if (Nc < NR) {                                                             // the green circle and (Nc - 1) circles round it, evenly spaced; a part-count is a part-size last circle
        const kc = Math.max(1, Nc - 1), ratio = Math.max(1 / (CR * Math.sin(Math.PI / Math.max(3, kc))), 2.15);
        rd = R / (1 + ratio); const rho = rd * ratio, full = Math.floor(kc + 1e-6), frac = kc - full, cnt = full + (frac > 1e-4 ? 1 : 0), step = TAU / kc;
        for (let j = 0; j < cnt; j++) {
          const sc = j < full ? 1 : frac, a = rot + (j < full ? j * step : (full - 1) * step + (TAU - (full - 1) * step) / 2), x = cx + Math.cos(a) * rho * k1, y = cy + Math.sin(a) * rho * k1, r = lerp(rd * sc, R, e * sc);
          ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU);
          if (j < full) spots.push([x, y]);
        }
      } else {
        const L = hexLayout(Nc), cr = Math.cos(rot), sr = Math.sin(rot), u = soft(Math.max(0, Math.min(1, (Nc - NR) / 2))), mulIn = (1 - u) * Math.sqrt(3) + u;
        rd = L.rd;
        for (let m = 1; m <= L.m + 1; m++) {                                     // the green circle (the first shell) is drawn after these, at the centre, the same size
          const sc = m <= L.m ? 1 : L.w; if (sc < 0.12) continue;                // a new ring only shows once it is a visible size, never as specks
          const r = lerp(rd * sc, R, e * sc), pts = SH[m].pts, mul = m === 1 ? mulIn : 1, sk = L.s * mul * k1;
          for (let j = 0; j < pts.length; j++) {
            const ux = pts[j][0], uy = pts[j][1], x = cx + (ux * cr - uy * sr) * sk, y = cy + (ux * sr + uy * cr) * sk;
            ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU);
          }
        }
      }
      ctx.fill();
      /* the green circle is the first circle of the pattern itself, at its centre and exactly the same size as all the others; at the very end it is the one that grows, outwards, until it is the whole circle */
      const ra = lerp(rd, R + 1.5, fe);
      { /* 20 Dec: the circle is tennis felt. On the first number it is plain lime felt; with every number more of the gradient ball's
           colours come through (cyan, a touch of pink, off-white), and at the end it is dense fur with the fy mark pressed into it */
        const rr = Math.max(0.6, ra);
        ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rr, 0, TAU); ctx.clip();
        ctx.fillStyle = FELT.lime || `rgb(${LIME[0]},${LIME[1]},${LIME[2]})`; ctx.fillRect(cx - rr, cy - rr, rr * 2, rr * 2);
        const ga = soft(prog || 0);
        if (ga > 0.01) {
          if (FELT.mesh) { ctx.globalAlpha = ga; ctx.drawImage(FELT.mesh, cx - rr, cy - rr, rr * 2, rr * 2); }   // the photographed mesh-gradient felt comes through, number by number
          else { [[-0.42, -0.38, 0.95, "34,220,236"], [0.46, -0.30, 0.85, "255,170,225"], [0.30, 0.50, 0.90, "239,234,219"]].forEach(([ox, oy, sz, col]) => { const bx = cx + ox * rr, by = cy + oy * rr, g = ctx.createRadialGradient(bx, by, 0, bx, by, sz * rr); g.addColorStop(0, `rgba(${col},0.9)`); g.addColorStop(1, `rgba(${col},0)`); ctx.globalAlpha = ga; ctx.fillStyle = g; ctx.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); }); }
        }
        if (ga > 0.01) { /* it is the gradient tennis ball: its white seam curves over the top and under the bottom, leaving the middle for the wordmark */
          ctx.globalAlpha = ga; ctx.lineCap = "round";
          [[-1.32, 1], [1.32, -1]].forEach(([oy]) => { for (let ps = 0; ps < 2; ps++) { ctx.strokeStyle = ps ? "rgba(246,243,232,0.96)" : "rgba(0,0,0,0.22)"; ctx.lineWidth = rr * (ps ? 0.05 : 0.075); ctx.beginPath(); ctx.arc(cx, cy + oy * rr, rr * 0.92, 0, TAU); ctx.stroke(); } });
        }
        /* a ball, not a flat disc: soft shade round the rim, a little light top-left */
        { ctx.globalAlpha = 1; const sh = ctx.createRadialGradient(cx - rr * 0.25, cy - rr * 0.3, rr * 0.2, cx, cy, rr); sh.addColorStop(0, "rgba(255,255,255,0.10)"); sh.addColorStop(0.6, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(0,0,0,0.26)"); ctx.fillStyle = sh; ctx.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); }
        ctx.restore();
      }
      /* the studios' logos, once the count has settled on seven, gone again as the circles begin to join */
      const lw = Nc < NR ? Math.max(0, Math.min(1, 1 - Math.abs(Nc - SF.studios.length - 1) / 0.5)) * (1 - Math.min(1, merge / 0.3)) : 0;   // only on the seven studios, never on the counts before
      if (lw > 0.01 && spots.length >= SF.studios.length) {
        const a = soft(lw);                                                       // one logo on each black circle; the green one in the middle stays empty
        if (lgHover >= 0 && spots[lgHover]) { ctx.strokeStyle = `rgb(${LIME[0]},${LIME[1]},${LIME[2]})`; ctx.lineWidth = Math.max(3, rd * 0.045); ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(spots[lgHover][0], spots[lgHover][1], rd - ctx.lineWidth / 2, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
        STUDIO_LOGOS.forEach((L, j) => placeLogo(L, spots[j][0], spots[j][1], rd, a, false));
      }
      setLinks(spots, rd, lw > 0.85 && spots.length >= SF.studios.length);
      { /* the Studiofy "fy" mark comes out in the green circle as the studios' logos arrive, and grows with the circle at the end */
        const da = Math.max(soft(lw), fe);
        if (da > 0.003) {
          const fs = Math.max(0.6, ra) * (0.6 + 0.4 * da), k = fs * 1.5 / 505;   // 20 Dec: the full wordmark, three quarters of the ball wide
          /* the mark is pressed into the felt: a darker, damp dent with a shadow under its upper edges and a lit lip under it */
          ctx.save(); ctx.globalAlpha = da; ctx.translate(cx - 252.5 * k, cy - 64 * k); ctx.scale(k, k);
          ctx.save(); ctx.translate(1.5, 4); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.stroke(LOGO_MARK); ctx.restore();   // the lit lower lip
          ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = "rgb(118,132,92)"; ctx.fill(LOGO_MARK); ctx.globalCompositeOperation = "source-over";
          ctx.save(); ctx.clip(LOGO_MARK); ctx.shadowColor = "rgba(10,20,0,0.9)"; ctx.shadowBlur = 12 * k * dpr; ctx.shadowOffsetY = 8 * k * dpr; ctx.shadowOffsetX = 3 * k * dpr; ctx.lineWidth = 5; ctx.strokeStyle = "rgba(0,0,0,0.5)"; ctx.stroke(LOGO_MARK); ctx.restore();
          ctx.restore();
        }
      }
    }

    /* the readout: heading and metric never move; the number runs from one metric to the next, the label swaps at the halfway point */
    const fmt = (v, st) => (st.comma ? Math.round(v).toLocaleString("en-US") : String(Math.round(v)));
    let lastNum = "", lastLab = "", lastTick = -1;
    function readout(i, t, fin) {
      let txt, lab, labOp = 1, noteOp = 0;
      if (i >= n - 1) {                                                         // the last metric, then the closing "1 connected studio"
        const lastS = stats[n - 1];
        if (fin <= 0) { txt = lastS.raw[0]; lab = lastS.raw[1]; }
        else if (fin >= 1) { txt = FIN.num; lab = FIN.label; noteOp = 1; }
        else { const v = Math.exp(lerp(Math.log(lastS.v || 1), 0, soft(fin))); txt = fmt(v, lastS) + (fin < 0.5 ? lastS.suf : ""); lab = fin >= 0.5 ? FIN.label : lastS.raw[1]; labOp = Math.min(1, Math.abs(fin - 0.5) * 4); noteOp = Math.max(0, (fin - 0.6) / 0.4); }
      } else if (t <= 0) { txt = stats[i].raw[0]; lab = stats[i].raw[1]; }
      else if (t >= 1) { txt = stats[i + 1].raw[0]; lab = stats[i + 1].raw[1]; }
      else {
        const v = Math.exp(lerp(Math.log(stats[i].v || 1), Math.log(stats[i + 1].v || 1), t)), to = t >= 0.5 ? stats[i + 1] : stats[i];
        txt = fmt(v, to) + to.suf; lab = to.raw[1]; labOp = Math.min(1, Math.abs(t - 0.5) * 4);
      }
      if (txt !== lastNum) { numEl.textContent = txt; lastNum = txt; }
      if (lab !== lastLab) { labEl.textContent = lab; lastLab = lab; noteEl.textContent = FIN.note; }
      labEl.style.opacity = labOp.toFixed(3); noteEl.style.opacity = noteOp.toFixed(3);
      const tk = i >= n ? n : i === n - 1 ? (fin > 0.5 ? n : n - 1) : (t > 0.5 ? i + 1 : i);
      if (tk !== lastTick) { lastTick = tk; ticks.forEach(b => b.classList.toggle("on", +b.dataset.i === tk)); listSet(tk); }
    }

    /* ---- the "List" design ---- */
    const listEl = $(".stat-list", el), slRows = $$(".sl-row", el), slLabs = $$(".sl-lab", el), tabs = $$(".stat-tabs button", el);
    let listA = 0;
    const wideList = () => innerWidth > 860;
    function listSet(a) {
      if (a !== undefined) listA = a;
      slRows.forEach((r, i) => r.classList.toggle("on", i === listA));
      slLabs.forEach((l, i) => { l.classList.toggle("on", i === listA); l.classList.toggle("past", i < listA); });
      if (wideList()) {                                                          // wide: the column slides so the number being read always sits at the same spot; the rows far from it fade out
        const rh = parseFloat(listEl.style.getPropertyValue("--rh")) || 100, ay = parseFloat(listEl.style.getPropertyValue("--ay")) || 250;
        $(".sl-nums", el).style.transform = `translateY(${(ay - (listA * rh + rh / 2)).toFixed(1)}px)`;
        slRows.forEach((r, i) => { const d = i - listA; r.style.opacity = d < -1 ? 0 : d < 0 ? 0.55 : d > 4 ? 0 : 1; });
      } else { $(".sl-nums", el).style.transform = ""; slRows.forEach(r => { r.style.opacity = ""; }); }
    }
    function listPlace() {
      const H = listEl.clientHeight, W = listEl.clientWidth; if (H < 50) return;
      if (wideList()) {                                                          // the reference's proportions: numbers about 8% of the stage width, label the same size, number column centred a little left of middle
        const fs = Math.min(W * 0.074, H * 0.12), rh = fs * 1.08, ay = H * 0.28;
        listEl.style.setProperty("--fs", fs.toFixed(1) + "px"); listEl.style.setProperty("--rh", rh.toFixed(1) + "px"); listEl.style.setProperty("--ay", ay.toFixed(1) + "px");
        slLabs.forEach(l => { const want = ay - rh * 0.5 + fs * 0.02; l.style.top = Math.max(0, Math.min(want, H - l.offsetHeight - 24)).toFixed(1) + "px"; });
      } else {                                                                   // narrow: all the rows fit; each label starts level with its number and stays on the stage
        const rh = Math.max(34, Math.min(100, H / slRows.length)), fs = rh * 0.86;
        listEl.style.setProperty("--rh", rh.toFixed(1) + "px"); listEl.style.setProperty("--fs", fs.toFixed(1) + "px");
        const lead = parseFloat(getComputedStyle(slLabs[0]).lineHeight) || fs * 0.5, total = rh * slRows.length, top0 = (H - total) / 2;
        slLabs.forEach((l, i) => { const want = top0 + i * rh + rh / 2 - lead / 2; l.style.top = Math.max(0, Math.min(want, H - l.offsetHeight - 2)).toFixed(1) + "px"; });
      }
      listSet();
    }
    const setView = v => { const was = root.dataset.view, r0 = root.getBoundingClientRect(), p0 = Math.max(0, Math.min(1, -r0.top / Math.max(1, r0.height - innerHeight))), Uo = was === "canvas" ? U + EX : U, Un = v === "canvas" ? U + EX : U; root.dataset.view = v; root.style.setProperty("--n", Un);
      if (was !== v) { const r1 = root.getBoundingClientRect(); scrollTo(0, r1.top + scrollY + Math.min(1, p0 >= 0.99 ? 1 : p0 * Uo / Un) * (r1.height - innerHeight)); cur = tgt = readP(); }
       tabs.forEach(b => { const on = b.dataset.view === v; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }); placeThumb(); if (v === "canvas") { scWorld.classList.remove("intro"); void scWorld.offsetWidth; scWorld.classList.add("intro"); clearTimeout(scIntroT); scIntroT = setTimeout(() => scWorld.classList.remove("intro"), 1500); } requestAnimationFrame(() => { listPlace(); scLayout(); render(cur); kick(); scStart(); }); };
    let scIntroT = 0;
    tabs.forEach(b => b.addEventListener("click", () => setView(b.dataset.view)));
    addEventListener("resize", listPlace); if (document.fonts && document.fonts.ready) document.fonts.ready.then(listPlace);
    new ResizeObserver(listPlace).observe(listEl);

    /* ---- the "Canvas" design: the numbers laid out on a design canvas. A camera pans and zooms between frames; named cursors (the studios) draw the links between related numbers. ---- */
    const scArt = $("#scArt", el), scWorld = $("#scWorld", el), scZoomEl = $("#scZoom", el), scIns = $("#scIns", el), scToast = $("#scToast", el), scPres = $("#scPres", el), scLayers = $("#scLayers", el);
    const thumbEl = $(".stat-tabs .thumb", el);
    const c01 = v => Math.max(0, Math.min(1, v));
    const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 20);
    const KEYS = ["research", "client", "designer", "system", "project", "industr", "discipline", "studio"];           // the order the camera visits them: related numbers are neighbours
    const SLOTS = [[0, 0], [640, 90], [1060, -50], [1090, 290], [560, 430], [60, 480], [100, 760], [420, 780]];    // where each one sits on the canvas (top-left, canvas units)
    const NAMES = ["hours-of-research", "clients-return", "designers", "design-systems", "projects", "industries", "disciplines", "studios"];
    const LINKS = [[0, 1, "why they stay", "Because we listen first"], [2, 3, "builds", "Every system starts with a designer"], [4, 5, "across sectors", "Same craft, every sector"], [6, 7, "under one roof", "Seven cities, one team"]];
    const CODES = { mumbai: "MUM", pune: "PUN", hyderabad: "HYD", bengaluru: "BLR", chennai: "MAA", kolkata: "CCU", gurugram: "GGN" };
    const used = new Set(), ord = []; let matched = 0;
    KEYS.forEach(k => { const j = stats.findIndex((x, idx) => !used.has(idx) && new RegExp(k, "i").test(x.raw[1])); if (j >= 0) { used.add(j); ord.push(j); matched++; } });
    stats.forEach((x, j) => { if (!used.has(j)) ord.push(j); });
    const links = matched === KEYS.length ? LINKS : [];
    const lnV = Math.log(vmin), lnR = Math.max(0.0001, Math.log(vmax) - lnV);
    const FR = ord.map((j, k) => {                                                  // frame size follows the value of the number
      const f = 0.42 + 0.58 * ((Math.log(Math.max(stats[j].v, vmin)) - lnV) / lnR), w = Math.round(520 * f), h = Math.round(300 * f);
      const sl = SLOTS[k] || [240 - (k - 7) * 360, 640 + (k - 7) * 60];
      return { k, j, x: sl[0], y: sl[1], w, h, cx: sl[0] + w / 2, cy: sl[1] + h / 2, name: matched === KEYS.length && k < NAMES.length ? NAMES[k] : slug(stats[j].raw[1]), st: stats[j] };
    });
    let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
    FR.forEach(f => { bx0 = Math.min(bx0, f.x); by0 = Math.min(by0, f.y); bx1 = Math.max(bx1, f.x + f.w); by1 = Math.max(by1, f.y + f.h); });
    const BB = { x: bx0, y: by0, w: bx1 - bx0, h: by1 - by0 }, GR = { w: 560, h: 340, x: BB.x + BB.w / 2 - 280, y: BB.y + BB.h / 2 - 170 }, GC = [GR.x + GR.w / 2, GR.y + GR.h / 2];
    const bez = (p, u) => { const m = 1 - u; return [m * m * m * p[0][0] + 3 * m * m * u * p[1][0] + 3 * m * u * u * p[2][0] + u * u * u * p[3][0], m * m * m * p[0][1] + 3 * m * m * u * p[1][1] + 3 * m * u * u * p[2][1] + u * u * u * p[3][1]]; };
    const LK = links.map(([a, b, chip, say]) => {
      const A = FR[a], B = FR[b], dx = B.cx - A.cx, dy = B.cy - A.cy, hor = Math.abs(dx) * 0.7 >= Math.abs(dy);
      let p0, p3, p1, p2;
      if (hor) { const sg = dx > 0 ? 1 : -1, d = Math.max(60, Math.abs(dx) * 0.45); p0 = [dx > 0 ? A.x + A.w : A.x, A.cy]; p3 = [dx > 0 ? B.x : B.x + B.w, B.cy]; p1 = [p0[0] + sg * d, p0[1]]; p2 = [p3[0] - sg * d, p3[1]]; }
      else { const sg = dy > 0 ? 1 : -1, d = Math.max(60, Math.abs(dy) * 0.45); p0 = [A.cx, dy > 0 ? A.y + A.h : A.y]; p3 = [B.cx, dy > 0 ? B.y : B.y + B.h]; p1 = [p0[0], p0[1] + sg * d]; p2 = [p3[0], p3[1] - sg * d]; }
      return { a, b, chip, say, p: [p0, p1, p2, p3], off: hor ? { sx: (dx > 0 ? 1 : -1) * 40, wy: -B.h / 2, sy: -100 } : { sx: 0, wy: 0, sy: (dy > 0 ? -1 : 1) * 130 } };
    });
    const studioList = SF.studios, code = st => CODES[st.slug] || st.name.slice(0, 3).toUpperCase();
    const ARROW = '<svg viewBox="0 0 18 18"><path d="M2 1l13 7-6 2-2 6z" fill="currentColor" stroke="#fff" stroke-width="1" stroke-linejoin="round"/></svg>';
    const GLYPH = '<svg viewBox="0 0 12 12"><path d="M4 1.2v9.6M8 1.2v9.6M1.2 4h9.6M1.2 8h9.6" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/></svg>';
    scWorld.innerHTML = `
      <svg class="sc-links" width="1" height="1">${LK.map((l, i) => { const d = `M${l.p[0]} C${l.p[1]} ${l.p[2]} ${l.p[3]}`; return `<path class="sc-ln" id="scLn${i}" pathLength="1" d="${d}"/><path class="sc-pulse" id="scPu${i}" pathLength="1" d="${d}"/><circle class="sc-end" id="scE${i}a"/><circle class="sc-end" id="scE${i}b"/>`; }).join("")}</svg>
      <div class="sc-marq" id="scMarq"></div>
      ${FR.map(f => `<div class="sc-fr" data-k="${f.k}" style="left:${f.x}px;top:${f.y}px;width:${f.w}px;height:${f.h}px;--rad:${Math.round(f.h * 0.07)}px;--k:${f.k}">
        <span class="sc-tag">${GLYPH}${f.name}</span><span class="sc-who"></span>
        <span class="sc-num" style="font-size:${(f.h * 0.44).toFixed(1)}px;left:${(f.w * 0.07).toFixed(1)}px;top:${(f.h * 0.1).toFixed(1)}px">${esc(f.st.raw[0])}</span>
        <span class="sc-lab" style="font-size:${Math.max(10, f.h * 0.09).toFixed(1)}px;left:${(f.w * 0.07).toFixed(1)}px;right:${(f.w * 0.07).toFixed(1)}px;bottom:${(f.h * (f.st.suf.includes("%") ? 0.17 : 0.1)).toFixed(1)}px">${esc(f.st.raw[1])}</span>
        ${f.st.suf.includes("%") ? `<i class="sc-meter" style="left:${(f.w * 0.07).toFixed(1)}px;right:${(f.w * 0.07).toFixed(1)}px;bottom:${(f.h * 0.07).toFixed(1)}px;height:${Math.max(6, f.h * 0.035).toFixed(1)}px"><b style="--v:${Math.min(100, f.st.v)}%"></b></i>` : ""}
        <i class="hd h1"></i><i class="hd h2"></i><i class="hd h3"></i><i class="hd h4"></i><span class="sc-dim">${f.w} × ${f.h}</span></div>`).join("")}
      <div class="sc-grp" id="scGrp" style="left:${GR.x}px;top:${GR.y}px;width:${GR.w}px;height:${GR.h}px">
        <span class="sc-tag">${GLYPH}connected-studio</span><i class="sc-glogo"></i><span class="sc-glab" style="font-size:${GR.h * 0.085}px">${esc(FIN.label)}</span><span class="sc-gnote" style="font-size:${GR.h * 0.05}px">${esc(FIN.note)}</span>
        <i class="hd h1"></i><i class="hd h2"></i><i class="hd h3"></i><i class="hd h4"></i><span class="sc-dim">${GR.w} × ${GR.h}</span></div>
      ${LK.map((l, i) => `<i class="sc-rip" id="scR${i}" style="left:${l.p[3][0]}px;top:${l.p[3][1]}px"></i>`).join("")}
      ${LK.map((l, i) => `<span class="sc-chip" id="scC${i}" data-l="${i}">${esc(l.chip)}</span>`).join("")}
      ${LK.map((l, i) => `<div class="sc-cur ${i % 2 ? "cy" : "li"}" id="scU${i}">${ARROW}<span class="tg">${esc(studioList[i % studioList.length].name)}</span><span class="say"><span class="tx"></span></span></div>`).join("")}
      ${studioList.slice(0, 7).map((st, i) => `<div class="sc-cur sc-gc ${i % 2 ? "cy" : "li"}" id="scG${i}">${ARROW}<span class="tg">${esc(code(st))}</span><span class="say"><span class="tx"></span></span></div>`).join("")}`;
    scPres.innerHTML = studioList.slice(0, 3).map((st, i) => `<b class="${["li", "cy", "bk"][i]}" title="${esc(st.name)}">${esc(st.name.charAt(0))}</b>`).join("") + (studioList.length > 3 ? `<b class="bk" title="${studioList.slice(3).map(x => esc(x.name)).join(", ")}">+${studioList.length - 3}</b>` : "");
    scLayers.textContent = FR.length;
    const FE = $$(".sc-fr", scWorld), NE = FE.map(e => $(".sc-num", e)), WH = FE.map(e => $(".sc-who", e)), scGrp = $("#scGrp", scWorld), scMarq = $("#scMarq", scWorld), PE = $$("b", scPres);
    const LP = LK.map((l, i) => ({ ln: $("#scLn" + i, scWorld), pu: $("#scPu" + i, scWorld), ea: $("#scE" + i + "a", scWorld), eb: $("#scE" + i + "b", scWorld), chip: $("#scC" + i, scWorld), cur: $("#scU" + i, scWorld), rip: $("#scR" + i, scWorld), arrived: false, talk: false, t0: 0, typed: -1 }));
    const P_TX = LP.map(P => $(".tx", P.cur));
    const GC7 = $$(".sc-gc", scWorld), GT = GC7.map(e => $(".tx", e)), ownS = FR.map(() => -1), numDone = FR.map(() => true), gtS = GC7.map(() => "");
    const LINES = ["Logging interviews", "Checking the return rate", "Updating the roster", "Shipping a component", "Adding a case study", "Mapping the sectors", "Balancing the crafts", "Opening a new room"];
    let artW = 0, artH = 0, CAMS = [], WIDE = null, WIDEZ = null, FINC = null, insKey = "", lastSel = -2, lastGSel = false, lastStop = -1, cu = null;
    let scT = 0, scPx = 0, scPy = 0, scTx = 0, scTy = 0, scRaf = 0, scLast = 0, scArgs = [0, 0, 0];
    const seenS = FR.map(() => false), hovS = FR.map(() => false);
    const camFor = (r, fw, fh, mz) => ({ cx: r.x + r.w / 2, cy: r.y + r.h / 2, z: Math.min(artW * fw / r.w, artH * fh / r.h, mz) });
    const camMix = (a, b, u) => ({ cx: a.cx + (b.cx - a.cx) * u, cy: a.cy + (b.cy - a.cy) * u, z: Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * u) });
    function scLayout() {
      artW = scArt.clientWidth; artH = scArt.clientHeight; if (artW < 40 || artH < 40) return;
      CAMS = FR.map(f => camFor(f, 0.66, 0.6, 2.6)); WIDE = camFor(BB, 0.9, 0.86, 1); WIDEZ = { cx: WIDE.cx, cy: WIDE.cy, z: WIDE.z * 1.1 }; FINC = camFor(GR, 0.74, 0.7, 2.2);
    }
    const SW = '<i class="tk-swatch"></i>#0B0B0A';
    function insSet(key, title, meta, rows) {
      if (key === insKey) return; insKey = key;
      scIns.innerHTML = `<h4><span>${title}</span>${meta ? `<b>${meta}</b>` : ""}</h4>` + rows.map(([a, b, h], i) => `<div class="tk-row${h ? " hot" : ""}" style="--i:${i}"><span>${a}</span><output>${b}</output></div>`).join("");
    }
    /* jump the scroll to the stop where a given number is on stage (same maths as the ticks) */
    function scGo(k) {
      const r = root.getBoundingClientRect(), sp = k >= n ? n + EX - 1 + 0.3 : k + (k === 0 ? 0.42 : 0.25);
      scrollTo({ top: r.top + scrollY + (sp / (U + EX)) * (r.height - innerHeight), behavior: "smooth" });
    }
    function drawCanvas(i, f, t) {
      if (!WIDE) { scLayout(); if (!WIDE) return; }
      const n1 = n - 1, g = i >= n ? 1 : i === n1 ? t : 0, posC = i >= n ? n : i + t;
      let cam;
      if (i >= n) cam = FINC;
      else if (i === n1) cam = g < 0.14 ? camMix(CAMS[n1], WIDE, soft(g / 0.14)) : g < 0.62 ? camMix(WIDE, WIDEZ, soft(c01((g - 0.14) / 0.4))) : camMix(WIDEZ, FINC, soft((g - 0.62) / 0.38));
      else if (i === 0) cam = f < 0.5 ? camMix(WIDE, CAMS[0], soft(c01((f - 0.02) / 0.28))) : camMix(CAMS[0], CAMS[1], t);
      else cam = camMix(CAMS[i], CAMS[i + 1], t);
      const z = cam.z, iz = 1 / z;
      scWorld.style.transform = `translate(${(artW / 2 - cam.cx * z - scPx * 10).toFixed(2)}px,${(scArt.clientHeight / 2 - cam.cy * z - scPy * 7).toFixed(2)}px) scale(${z.toFixed(4)})`;
      scWorld.style.setProperty("--iz", iz.toFixed(4)); scZoomEl.textContent = Math.round(z * 100) + "%";
      const pxw = -scPx * 9 * iz, pyw = -scPy * 6 * iz;                                  // the cursors sit a little nearer to you than the frames
      /* what is selected */
      let sel = i >= n ? -1 : i === n1 ? (g < 0.06 ? n1 : -1) : i === 0 && f < 0.12 ? -1 : (t > 0.5 ? i + 1 : i);
      if (sel !== lastSel) { lastSel = sel; FE.forEach((e, k) => e.classList.toggle("sel", k === sel)); if (sel >= 0) cu = { k: sel, t0: scT }; }
      const gSel = g > 0.94; if (gSel !== lastGSel) { lastGSel = gSel; scGrp.classList.toggle("sel", gSel); }
      FE.forEach((e, k) => { const sn = posC >= k - 0.5 && i < n; if (sn !== seenS[k]) { seenS[k] = sn; e.classList.toggle("seen", sn); } });
      /* the number counts up when its frame is selected */
      NE.forEach((ne, k) => {                                                            // only one number counts at a time; any other is put back to its real value
        if (cu && cu.k === k) { const fr = FR[k], pr = c01((scT - cu.t0) / 0.9), e = 1 - Math.pow(1 - pr, 4); ne.textContent = pr >= 1 ? fr.st.raw[0] : fmt(fr.st.v * e, fr.st) + fr.st.suf; numDone[k] = pr >= 1; if (pr >= 1) cu = null; }
        else if (!numDone[k]) { ne.textContent = FR[k].st.raw[0]; numDone[k] = true; }
      });
      /* the merge at the end: a marquee, seven cursors, then the frames fold into one */
      const TA = 0.2, TW = 0.52, fold = soft(c01((g - 0.62) / 0.22)), showMarq = g > TW - 0.02 && fold < 0.5 ? c01((g - (TW - 0.02)) / 0.1) : 0;
      scMarq.style.cssText = `left:${BB.x - 30}px;top:${BB.y - 30}px;width:${BB.w + 60}px;height:${BB.h + 60}px;opacity:${showMarq.toFixed(3)}`;
      FE.forEach((e, k) => {
        if (fold > 0) { const fr = FR[k]; e.style.transform = `translate(${((GC[0] - fr.cx) * fold).toFixed(1)}px,${((GC[1] - fr.cy) * fold).toFixed(1)}px) scale(${(1 - 0.5 * fold).toFixed(3)})`; e.style.opacity = (1 - fold).toFixed(3); e.style.pointerEvents = fold > 0.2 ? "none" : ""; }
        else if (e.style.transform) { e.style.transform = ""; e.style.opacity = ""; e.style.pointerEvents = ""; }
      });
      scGrp.style.opacity = c01((g - 0.74) / 0.16).toFixed(3); scGrp.style.transform = `scale(${(0.94 + 0.06 * soft(c01((g - 0.74) / 0.2))).toFixed(3)})`;
      scToast.style.opacity = (g < 0.68 ? 0 : g < 0.9 ? 1 : c01(1 - (g - 0.9) / 0.07)).toFixed(3); scToast.style.transform = `translateY(${((1 - c01((g - 0.66) / 0.08)) * -8).toFixed(1)}px)`;
      /* links: a cursor drags a line from one number to the next while the camera pans along it */
      let linkLive = -1;
      LK.forEach((l, k) => {
        const P = LP[k], u = i >= n ? 1 : c01(posC - (l.b - 1)), lf = 1 - fold, pt = bez(l.p, u);
        P.ln.style.strokeDashoffset = (1 - u).toFixed(4); P.ln.style.opacity = lf.toFixed(3); P.ln.setAttribute("stroke-width", (2.4 * iz).toFixed(3));
        P.pu.setAttribute("stroke-width", (3.4 * iz).toFixed(3)); P.pu.style.opacity = u >= 0.999 ? (lf * 0.95).toFixed(3) : "0";
        P.ea.setAttribute("stroke-width", (1.8 * iz).toFixed(3)); P.eb.setAttribute("stroke-width", (1.8 * iz).toFixed(3));
        const r = 5 * iz; P.ea.setAttribute("cx", l.p[0][0]); P.ea.setAttribute("cy", l.p[0][1]); P.ea.setAttribute("r", r.toFixed(2)); P.ea.style.opacity = (u > 0.01 ? lf : 0);
        P.eb.setAttribute("cx", l.p[3][0]); P.eb.setAttribute("cy", l.p[3][1]); P.eb.setAttribute("r", r.toFixed(2)); P.eb.style.opacity = (u > 0.985 ? lf : 0);
        const mid = bez(l.p, 0.5), ca = c01((u - 0.88) / 0.12) * lf * (1 - 0.8 * c01((g - 0.1) / 0.1)), pop = soft(c01((u - 0.9) / 0.1));
        P.chip.style.cssText = `transform:translate(${mid[0].toFixed(1)}px,${mid[1].toFixed(1)}px) scale(${(iz * (0.82 + 0.18 * pop)).toFixed(4)}) translate(-50%,-150%);opacity:${ca.toFixed(3)};pointer-events:${ca > 0.6 ? "auto" : "none"}`;
        const at = (u >= 1 || u <= 0) ? 1 : 0, dr = Math.sin(scT * 0.9 + k * 1.9) * 7 * at, dr2 = Math.cos(scT * 0.8 + k * 1.3) * 5 * at;   // resting cursors float
        const talk = u > 0.97 && sel === l.b && g < 0.05, rest = soft(c01((u - 0.9) / 0.1));
        P.cur.style.cssText = `transform:translate(${(pt[0] + (dr + l.off.sx * rest) * iz + pxw).toFixed(1)}px,${(pt[1] + (dr2 + l.off.sy * rest) * iz + l.off.wy * rest + pyw).toFixed(1)}px) scale(${iz.toFixed(4)});opacity:${(1 - c01((g - 0.04) / 0.2)).toFixed(3)}`;
        if (talk !== P.talk) { P.talk = talk; P.cur.classList.toggle("talk", talk); if (talk) P.t0 = scT; else P.typed = -1; }
        if (talk) { const nn = Math.min(l.say.length, Math.floor((scT - P.t0 - 0.18) * 46)); if (nn !== P.typed) { P.typed = Math.max(0, nn); P_TX[k].textContent = l.say.slice(0, Math.max(0, nn)); P.cur.classList.toggle("typing", nn < l.say.length); } }
        const arr = u >= 0.985 && g < 0.3;                                                // the line lands: a ripple, a click, a pulse on the frame
        if (arr !== P.arrived) { P.arrived = arr; if (arr) { P.rip.classList.remove("go"); void P.rip.offsetWidth; P.rip.classList.add("go"); P.cur.classList.remove("click"); void P.cur.offsetWidth; P.cur.classList.add("click"); FE[l.b].classList.add("land"); setTimeout(() => FE[l.b].classList.remove("land"), 900); } }
        if (u > 0.03 && u < 0.97 && lf > 0.5) linkLive = k;
      });
      PE.forEach((b, k) => b.classList.toggle("live", k === linkLive || (k < LK.length && LP[k].talk)));
      /* the studios at work: seven cursors, one for each studio, fly in and visit different cards. They move them, edit them and leave a note, and hop on to the next card.
         Then they drag a selection round everything and the cards fold into one. */
      const NF = FR.length, NC = Math.min(3, GC7.length), BL = (TW - TA) / 2, TG = [[0, 0], [1, 0.3], [0.5, 1]];
      const spot = (c, bt) => { const fr = FR[(c * 3 + bt * 4) % NF]; return [fr.x + fr.w * (0.55 + 0.3 * (((c * 37) % 10) / 10)), fr.y + fr.h * (0.35 + 0.3 * (((c * 53) % 10) / 10))]; };
      const owner = FR.map(() => -1), wob = FR.map(() => [0, 0]); let beatNow = -1;
      GC7.forEach((e, k) => {
        if (k >= NC) { e.style.cssText = "opacity:0;pointer-events:none"; return; }                  // only a couple of studios are shown
        const tg = TG[k % TG.length], tx = BB.x - 30 + (BB.w + 60) * tg[0], ty = BB.y - 30 + (BB.h + 60) * tg[1];
        const ang = k / GC7.length * TAU + 0.6, sx = GC[0] + Math.cos(ang) * BB.w * 0.75, sy = GC[1] + Math.sin(ang) * BB.h * 0.9;
        let x, y, hp = -1, bt = 0;
        if (g < TA) { const s0 = spot(k, 0), u = soft(c01((g - 0.08) / (TA - 0.08))); x = sx + (s0[0] - sx) * u; y = sy + (s0[1] - sy) * u; }
        else if (g < TW) {
          bt = Math.min(1, Math.floor((g - TA) / BL)); const loc = (g - TA - bt * BL) / BL, cu0 = spot(k, bt);
          if (bt === 0) { x = cu0[0]; y = cu0[1]; hp = loc; }
          else { const pv = spot(k, bt - 1), u = soft(c01(loc / 0.35)); x = pv[0] + (cu0[0] - pv[0]) * u; y = pv[1] + (cu0[1] - pv[1]) * u; if (loc >= 0.35) hp = (loc - 0.35) / 0.65; }
          beatNow = bt;
        } else { const s2 = spot(k, 1), u = soft(c01((g - TW) / 0.1)); x = s2[0] + (tx - s2[0]) * u; y = s2[1] + (ty - s2[1]) * u; }
        x += (GC[0] - x) * fold; y += (GC[1] - y) * fold;
        let line = "";
        if (hp >= 0 && g < TW) {                                                         // working on a card: it is moved a little, and a note is typed
          const fi = (k * 3 + bt * 4) % NF, amp = soft(c01(hp * 5)) * (1 - c01((hp - 0.82) * 5));
          const dx = Math.sin(g * 70 + k * 1.7) * 9 * amp, dy = Math.cos(g * 63 + k * 2.3) * 6 * amp;
          x += dx; y += dy; owner[fi] = k; wob[fi] = [dx, dy];
          if (hp > 0.12) { const L = LINES[fi % LINES.length]; line = L.slice(0, Math.floor(c01((hp - 0.12) / 0.5) * L.length)); }
        }
        const talk = line.length > 0;
        if (talk !== e.classList.contains("talk")) e.classList.toggle("talk", talk);
        if (line !== gtS[k]) { gtS[k] = line; GT[k].textContent = line; }
        e.classList.toggle("typing", talk && line.length < LINES[((k * 3 + bt * 4) % NF) % LINES.length].length);
        const op = k >= NC || g < 0.08 ? 0 : g < 0.8 ? 1 : c01(1 - (g - 0.8) / 0.09), sxs = (x + pxw) * z + (artW / 2 - cam.cx * z - scPx * 10), flip = sxs > artW - 250;
        if (flip !== e.classList.contains("flip")) e.classList.toggle("flip", flip);
        e.style.cssText = `transform:translate(${(x + pxw).toFixed(1)}px,${(y + pyw).toFixed(1)}px) scale(${iz.toFixed(4)});opacity:${op.toFixed(3)}`;
      });
      FE.forEach((e, k) => {                                                              // the card being worked on gets the studio's colour and name
        const o = owner[k];
        if (o !== ownS[k]) { ownS[k] = o; e.classList.toggle("work", o >= 0); if (o >= 0) { e.style.setProperty("--wc", o % 2 ? "var(--accent)" : "var(--lime)"); WH[k].textContent = code(studioList[o % studioList.length]); } }
        e.style.translate = o >= 0 ? `${wob[k][0].toFixed(1)}px ${wob[k][1].toFixed(1)}px` : "";
      });
      /* the inspector tells you what is selected */
      if (g > 0.76) insSet("g1", "Group", "", [["Name", "connected-studio"], ["Layers", `${FR.length} → 1`, 1], ["Fill", SW], ["Corner", "26"]]);
      else if (g >= TW) insSet("g0", `${FR.length} selected`, "", [["Width", "Mixed"], ["Fill", "Mixed"], ["Cursors", String(Math.min(3, studioList.length)), 1], ["Layers", String(FR.length)]]);
      else if (g > 0.1) insSet("w" + beatNow, "Activity", "live", [["Online", `${Math.min(3, GC7.length)} studios`, 1], ["Editing", `${Math.min(3, GC7.length)} frames`], ["Round", `${Math.max(1, beatNow + 1)} / 2`], ["Mode", "Live"]]);
      else if (linkLive >= 0) { const l = LK[linkLive]; insSet("l" + linkLive, "Link", `0${linkLive + 1}`, [["From", esc(FR[l.a].st.raw[0])], ["To", esc(FR[l.b].st.raw[0])], ["Style", "Curve"], ["Label", esc(l.chip), 1]]); }
      else if (sel >= 0) { const fr = FR[sel], lk = LK.find(l => l.a === sel || l.b === sel), other = lk ? FR[lk.a === sel ? lk.b : lk.a] : null; insSet("f" + sel, "Frame", `${String(sel + 1).padStart(2, "0")}/${String(FR.length).padStart(2, "0")}`, [["Name", fr.name], ["Value", esc(fr.st.raw[0]), 1], ["Size", `${fr.w} × ${fr.h}`], ["Fill", SW], ["Link", other ? esc(other.st.raw[0]) : "—"]]); }
      else insSet("c", "Canvas", "", [["Frames", String(FR.length)], ["Zoom", "Fit", 1], ["Camera", "Wide"], ["Links", String(LK.length)]]);
    }
    /* one light loop keeps the canvas alive while it is on screen: floating cursors, the pointer depth, typing, counting */
    function scTick(now) {
      scRaf = 0; if (root.dataset.view !== "canvas" || !near) return;
      const dt = Math.min(0.05, (now - scLast) / 1000 || 0.016); scLast = now; scT += dt;
      const k = 1 - Math.exp(-dt * 5); scPx += (scTx - scPx) * k; scPy += (scTy - scPy) * k;
      drawCanvas(scArgs[0], scArgs[1], scArgs[2]);
      scRaf = requestAnimationFrame(scTick);
    }
    function scStart() { if (!scRaf && root.dataset.view === "canvas" && near) { scLast = performance.now(); scRaf = requestAnimationFrame(scTick); } }
    scWorld.addEventListener("click", e => { const fe = e.target.closest(".sc-fr"); if (fe) return scGo(+fe.dataset.k); const ch = e.target.closest(".sc-chip"); if (ch) scGo(LK[+ch.dataset.l].b); });
    if (matchMedia("(pointer:fine)").matches) {
      scArt.addEventListener("pointermove", e => { const r = scArt.getBoundingClientRect(); scTx = (e.clientX - r.left) / r.width * 2 - 1; scTy = (e.clientY - r.top) / r.height * 2 - 1; }, { passive: true });
      scArt.addEventListener("pointerleave", () => { scTx = scTy = 0; });
    }
    function placeThumb() { const b = $(".stat-tabs button.on", el); if (!b || !thumbEl || !b.offsetWidth) return; thumbEl.style.width = b.offsetWidth + "px"; thumbEl.style.transform = `translateX(${b.offsetLeft}px)`; thumbEl.parentNode.classList.add("has-thumb"); }
    requestAnimationFrame(placeThumb); addEventListener("resize", placeThumb); if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeThumb);
    const scRO = new ResizeObserver(() => { scLayout(); if (root.dataset.view === "canvas") render(cur); }); scRO.observe(scArt);

    /* timeline: every metric gets its own stretch of scroll. The first half of it is a rest, so the number can be read; the second half carries on to the next.
       After the last metric the circles merge into one, which then turns green and takes the logo ("1 connected studio"), and rests. Everything is a pure function
       of the scroll position, so scrolling back reverses it. */
    let lastShown = -1;
    const HOLD = 0.5, EX = 1.3;   // in the canvas view the end has EX extra stretches of scroll: the studios need time to work
    function render(p) {
      p = Math.max(0, Math.min(1, p));
      let i, f, t;
      if (root.dataset.view === "canvas") {
        const sP = p * (U + EX), n1 = n - 1;
        if (sP < n1 + HOLD) { i = Math.min(n1, Math.floor(sP)); f = sP - i; t = i >= n1 || f < HOLD ? 0 : soft((f - HOLD) / (1 - HOLD)); }
        else { const gg = Math.max(0, Math.min(1, (sP - n1 - HOLD) / (EX - HOLD))); if (gg >= 1) { i = n; f = 1; t = 1; } else { i = n1; f = 0.75; t = gg; } }
      } else { const sPos = p * U; i = Math.min(U - 1, Math.floor(sPos)); f = p >= 1 ? 1 : sPos - i; t = i >= n ? 1 : f < HOLD ? 0 : soft((f - HOLD) / (1 - HOLD)); }
      let Nc, merge = 0, fin = 0;
      if (i < n - 1) Nc = Ni[i] * Math.pow(Ni[i + 1] / Ni[i], t);
      else { Nc = Ni[n - 1]; merge = i >= n ? 1 : Math.min(1, t / 0.6); fin = i >= n ? 1 : Math.max(0, Math.min(1, (t - 0.55) / 0.45)); }
      drawDots(Nc, merge, p * TAU * 0.55, fin, Math.max(0, Math.min(1, (i + t) / n)));
      readout(i, t, fin);
      /* a soft note each time a new statistic comes up (the first draw, and drawing again after a resize, make no sound) */
      const shown = i >= n ? n : i >= n - 1 ? (fin >= 0.5 ? n : n - 1) : (t >= 0.5 ? i + 1 : i);
      if (lastShown !== shown) { if (lastShown !== -1 && near && window.sfSound) window.sfSound.stat(shown, shown === n); lastShown = shown; }
      if (root.dataset.view === "canvas") { scArgs = [i, f, t]; if (!scRaf) drawCanvas(i, f, t); }
    }

    let cur = 0, tgt = 0, raf = 0, lastT = 0, near = false;
    const readP = () => { const r = root.getBoundingClientRect(); return Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - innerHeight))); };
    function loop(now) {
      raf = 0; const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016); lastT = now;
      tgt = readP(); cur += (tgt - cur) * (1 - Math.exp(-dt * (root.dataset.view === "canvas" ? 4.4 : 7))); if (Math.abs(tgt - cur) < 0.00005) cur = tgt;
      render(cur); if (cur !== tgt) raf = requestAnimationFrame(loop);
    }
    const kick = () => { const r = root.getBoundingClientRect(); document.body.classList.toggle("in-stat", r.top <= 0 && r.bottom >= innerHeight); near = r.top < innerHeight * 1.2 && r.bottom > -innerHeight * 0.2; if (near && !raf) { lastT = performance.now(); raf = requestAnimationFrame(loop); } if (near && root.dataset.view === "canvas") scStart(); };
    new ResizeObserver(() => { sizeUp(); cur = tgt = readP(); render(cur); }).observe(cv.parentElement);
    sizeUp(); cur = tgt = readP(); render(cur);
    addEventListener("scroll", kick, { passive: true }); addEventListener("resize", kick);
    window.__sfStat = { sec: el.closest("section"), stops() { const cvv = root.dataset.view === "canvas", r = root.getBoundingClientRect(), top = r.top + scrollY, span = r.height - innerHeight, D = cvv ? U + EX : U; const out = []; for (let i = 0; i <= n; i++) { const sp = i >= n ? (cvv ? n + EX - 1 : n) + 0.3 : i + HOLD * 0.5; out.push(Math.round(top + (sp / D) * span)); } return out; } };
    ticks.forEach(b => b.addEventListener("click", () => { const i = +b.dataset.i, cvv = root.dataset.view === "canvas", r = root.getBoundingClientRect(), sp = i >= n ? (cvv ? n + EX - 1 : n) + 0.3 : i + HOLD * 0.5, y = r.top + scrollY + (sp / (cvv ? U + EX : U)) * (r.height - innerHeight); scrollTo({ top: y, behavior: "instant" }); }));   // a click lands on that number at once
  };

  /* ---------- The four moves: one dark panel, four columns split by thin rules, steps stepping down; a photo follows the cursor ---------- */
  const PROC_IMG = ["assets/photos/who-2.jpg", "assets/cases/47-screens-became-9-1.jpg", "assets/cases/one-system-fourteen-products-2.jpg", "assets/cases/the-claim-that-settles-itself-1.jpg"];
  const PROC_OFF = [34, 6, 26, 54];   // how far down each column its text starts, in % of the column height
  function procPanel(el, title) {
    el.innerHTML = `<div class="proc" data-reveal>
      <h2 class="proc-title">${title}</h2>
      <div class="proc-cols">${SF.moves.map((m, i) => `<div class="proc-col" style="--o:${PROC_OFF[i]}%;--d:${i}">
        <div class="proc-txt"><span class="proc-n">${String(i + 1).padStart(2, "0")}</span><h3>${esc(m[0])}</h3><p>${esc(m[1])}</p><img class="proc-thumb" src="${PROC_IMG[i]}" alt="" loading="lazy"></div>
      </div>`).join("")}</div>
      <div class="proc-peek" aria-hidden="true"><img alt=""></div>
    </div>`;
    const panel = $(".proc", el), peek = $(".proc-peek", el), img = $("img", peek), cols = $$(".proc-col", el);
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    PROC_IMG.forEach(u => { const im = new Image(); im.src = u; });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let tx = 0, ty = 0, x = 0, y = 0, rot = 0, sc = 0.86, op = 0, want = 0, raf = 0, fresh = true;
    const frame = () => {
      raf = 0;
      const k = reduce ? 1 : 0.2;
      rot += (Math.max(-7, Math.min(7, (tx - x) * 0.05)) - rot) * k;
      x += (tx - x) * k; y += (ty - y) * k; sc += ((want ? 1 : 0.86) - sc) * k; op += (want - op) * (reduce ? 1 : 0.22);
      peek.style.transform = `translate3d(${(x - peek.offsetWidth / 2 + 14).toFixed(1)}px,${(y - peek.offsetHeight / 2).toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
      peek.style.opacity = op.toFixed(3);
      if (want || op > 0.01 || Math.abs(tx - x) > 0.4 || Math.abs(ty - y) > 0.4) raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const aim = e => { const r = panel.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; if (fresh) { x = tx; y = ty; fresh = false; } };
    cols.forEach((c, i) => {
      c.addEventListener("pointerenter", e => { aim(e); img.src = PROC_IMG[i]; want = 1; panel.classList.add("hov"); c.classList.add("on"); kick(); });
      c.addEventListener("pointermove", e => { aim(e); kick(); }, { passive: true });
      c.addEventListener("pointerleave", () => { c.classList.remove("on"); if (!cols.some(o => o.classList.contains("on"))) { want = 0; panel.classList.remove("hov"); fresh = true; } kick(); });
    });
  }
  /* ---------- The four moves, as cards: on wide screens the first card arrives big, then scales down into its place and the other three follow ---------- */
  function cardsShrink(el, title) {
    const sty = ["on-lime", "", "on-paper", ""];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pin = !reduce && window.matchMedia("(min-width: 1001px)").matches;
    const inner = (m, i) => `<div class="pr-top"><span class="ico-badge" data-ico="${MOVE_ICONS[i]}"></span><span class="pr-n">${String(i + 1).padStart(2, "0")}</span></div>
        <div class="pr-body"><h3 class="pr-name">${esc(m[0])}</h3><p class="pr-desc">${esc(m[1])}</p></div>`;
    el.innerHTML = `<div class="prc-track${pin ? " pinned" : ""}"><div class="prc-stick"><div class="prc-inner">
      <h2 class="proc-title prc-title"${pin ? "" : " data-reveal"}>${title}</h2>
      <div class="pr-cards">${SF.moves.map((m, i) => pin
        ? `<div class="pr-ph" aria-hidden="true"></div>`
        : `<article class="pr-card ${sty[i]}" data-reveal style="--d:${i}">${inner(m, i)}</article>`).join("")}</div>
      ${pin ? SF.moves.map((m, i) => `<article class="pr-card pr-big ${sty[i]}"><div class="pr-in">${inner(m, i)}</div></article>`).join("") : ""}
    </div></div></div>`;
    if (!pin) return;
    const track = $(".prc-track", el), stick = $(".prc-stick", el), ttl = $(".prc-title", el), phs = $$(".pr-ph", el), bigs = $$(".pr-big", el), bins = $$(".pr-in", el);
    const c01 = v => Math.max(0, Math.min(1, v));
    const out3 = t => 1 - Math.pow(1 - t, 3);
    const io5 = t => t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;   // very soft start and finish
    const lerp = (a, b, t) => a + (b - a) * t;
    const N = bigs.length, SPAN = 0.96 / N;   // each card gets an equal slice of the scroll: it arrives big, rests, then sinks into its place
    let target = 0, shown = -1, raf = 0;
    const target01 = () => { const r = track.getBoundingClientRect(), lead = innerHeight * 0.38; return c01((lead - r.top) / Math.max(1, r.height - innerHeight + lead)); };   // starts as soon as the heading is slightly up the screen
    const paint = p => {
      if (!stick.offsetWidth) return;   // the other view is showing
      const sw = stick.offsetWidth, sh = stick.offsetHeight;
      const top0 = ttl.offsetTop + ttl.offsetHeight + Math.max(40, Math.round(sh * 0.06)), bW = Math.min(sw * 0.8, sh * 1.55), bH = Math.min(sh * 0.66, sh - top0 - 40), bx = (sw - bW) / 2, by = top0;   // the big wide card sits below the heading
      bigs.forEach((big, i) => {
        const ph = phs[i], sx = ph.offsetLeft, sy = ph.offsetTop, sW = ph.offsetWidth, sH = ph.offsetHeight;   // the slot it ends in
        const q = (p - 0.02 - i * SPAN) / SPAN;                  // 0..1 across this card's slice
        const enter = out3(c01(q / 0.34));
        const t = io5(c01((q - 0.52) / 0.48));
        const f = lerp(Math.min(1.9, Math.max(1.25, bW / sW * 0.5)), 1, t);                                  // type shrinks with the card
        const W = lerp(bW, sW, t), H = lerp(bH, sH, t), X = lerp(bx, sx, t), Y = lerp(by, sy, t) + (1 - enter) * 190;
        big.style.cssText = `left:${X.toFixed(2)}px;top:${Y.toFixed(2)}px;width:${W.toFixed(2)}px;height:${H.toFixed(2)}px;opacity:${c01(enter * 1.6).toFixed(3)};z-index:${t >= 1 ? 1 : 3 + i}`;
        bins[i].style.cssText = `width:${(W / f).toFixed(2)}px;height:${(H / f).toFixed(2)}px;transform:scale(${f.toFixed(4)})`;
      });
    };
    /* the scroll position is eased toward, never jumped to, so the motion stays smooth even on a notchy wheel */
    const tick = () => {
      raf = 0;
      shown += (target - shown) * 0.075;
      if (Math.abs(target - shown) < 0.0004) shown = target;
      paint(shown);
      if (shown !== target) raf = requestAnimationFrame(tick);
    };
    const kick = () => { target = target01(); if (shown < 0) shown = target; if (!raf) raf = requestAnimationFrame(tick); };
    addEventListener("scroll", kick, { passive: true });
    addEventListener("resize", () => { shown = target = target01(); paint(shown); });
    addEventListener("load", () => { shown = target = target01(); paint(shown); });
    shown = target = target01(); paint(shown);
  }
  /* ---------- Second view: the headline stays put while tall tilted cards rise from below, one by one, and stack side by side over it ---------- */
  function cardsStack(el, title) {
    const tone = ["on-lime", "on-paper", "on-white", "on-grey"], tilt = [-1.6, 1.9, -1.2, 1.6];
    el.innerHTML = `<div class="prc-track pst pinned"><div class="prc-stick"><div class="pst-stage">
      <h2 class="proc-title prc-title pst-head">${title}</h2>
      ${SF.moves.map((m, i) => `<article class="pst-card ${tone[i]}"><span class="pst-n">${String(i + 1).padStart(2, "0")}</span><h3>${esc(m[0])}.</h3><p>${esc(m[1])}</p></article>`).join("")}
    </div></div></div>`;
    const track = $(".prc-track", el), stick = $(".prc-stick", el), copy = $(".pst-head", el), cards = $$(".pst-card", el);
    const c01 = v => Math.max(0, Math.min(1, v));
    const out4 = t => 1 - Math.pow(1 - t, 4);
    const io3 = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const lerp = (a, b, t) => a + (b - a) * t;
    let target = 0, shown = -1, raf = 0, last = 0;
    const target01 = () => { const r = track.getBoundingClientRect(), lead = innerHeight * 0.38; return c01((lead - r.top) / Math.max(1, r.height - innerHeight + lead)); };
    /* each card is thrown up by a spring when the scroll reaches its mark: it overshoots a touch, settles, and its tilt wobbles (and it drops back if you scroll up) */
    const sp = cards.map(() => ({ x: 0, v: 0, r: 0, rv: 0 }));
    const MARK = i => 0.05 + i * 0.13;
    const stepSprings = dt => {
      let busy = false;
      sp.forEach((q, i) => {
        const g = target >= MARK(i) ? 1 : 0;
        q.v += (130 * (g - q.x) - 18 * q.v) * dt; q.x += q.v * dt;       // position: damping ratio about 0.8, a small overshoot
        q.rv += (90 * (g - q.r) - 8 * q.rv) * dt; q.r += q.rv * dt;      // tilt: looser, so it rocks before it settles
        if (Math.abs(g - q.x) > 0.0008 || Math.abs(q.v) > 0.002 || Math.abs(g - q.r) > 0.0008 || Math.abs(q.rv) > 0.002) busy = true;
        else { q.x = q.r = g; q.v = q.rv = 0; }
      });
      return busy;
    };
    const paint = p => {
      if (!stick.offsetWidth) return;
      const sw = stick.offsetWidth, sh = stick.offsetHeight;
      const y1 = copy.offsetTop + copy.offsetHeight + Math.max(48, Math.round(sh * 0.075));                          // the cards settle below the heading
      const ch = Math.min(sh * 0.56, sh - y1 - 60), cw = Math.min(sw * 0.24, ch / 1.3), step = cw * 0.88;
      const x0 = (sw - (cw + step * (cards.length - 1))) / 2, xs = (sw - cw) / 2;
      const ex = io3(c01((p - 0.8) / 0.2));                           // leaving: cards lift away and blur out
      cards.forEach((c, i) => {
        const q = sp[i];
        const x = lerp(xs, x0 + i * step, q.x), y = lerp(sh + 50, y1, q.x) - ex * sh * 0.3, rot = tilt[i] * q.r;   // enter from the bottom centre and fly to the slot
        c.style.cssText = `width:${cw.toFixed(1)}px;height:${ch.toFixed(1)}px;transform:translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg);opacity:${q.x > 0.003 ? (1 - ex).toFixed(3) : 0};${ex > 0.02 ? `filter:blur(${(ex * 14).toFixed(1)}px);` : ""}z-index:${i + 1}`;
      });
      copy.style.opacity = (1 - ex * 0.7).toFixed(3);
    };
    const frame = now => {
      raf = 0;
      const dt = Math.min(0.033, (now - last) / 1000 || 0.016); last = now;
      shown += (target - shown) * 0.075; if (Math.abs(target - shown) < 0.0004) shown = target;
      let busy = false; for (let k = 0; k < 2; k++) busy = stepSprings(dt / 2) || busy;
      paint(shown);
      if (shown !== target || busy) raf = requestAnimationFrame(frame);
    };
    const kick = () => { target = target01(); if (shown < 0) shown = target; if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    addEventListener("scroll", kick, { passive: true });
    const re = () => { shown = target = target01(); sp.forEach((q, i) => { const g = target >= MARK(i) ? 1 : 0; q.x = q.r = g; q.v = q.rv = 0; }); paint(shown); };
    addEventListener("resize", re); addEventListener("load", re); re();
  }

  /* the four moves: on wide screens the headline stays and the four cards rise and stack under it (cardsStack); on phones, tablets and with reduced motion, plain cards (cardsShrink's static layout) */
  function cardsPanel(el, title) {
    const pin = !window.matchMedia("(prefers-reduced-motion: reduce)").matches && window.matchMedia("(min-width: 1001px)").matches;
    if (!pin) return cardsShrink(el, title);
    cardsStack(el, title);
  }
  R.process = el => cardsPanel(el, `Every project goes through <span class="hl">four moves.</span>`);

  R.capStack = el => {
    const sty = ["on-lime", "on-paper", ""];
    el.innerHTML = SF.capabilities.map((c, i) => {
      const k = sty[i % 3], cs = caseBy(c[2]);
      return `<article class="scard ${k}" style="--i:${i}${k ? "" : ";background:var(--surface-2)"}">
        <div class="head"><span class="row" style="gap:16px;flex-wrap:nowrap"><span class="ico-badge" data-ico="${CAP_ICONS[i]}"></span><span class="n">${String(i + 1).padStart(2, "0")}</span></span>${cs ? `<a class="link-arrow" href="${caseHref(cs)}">See it in ${esc(cs.title.replace(/\.$/, ""))}</a>` : ""}</div>
        <h3 class="t h-xl" style="font-size:clamp(2.6rem,7.4vw,7.6rem)">${esc(c[0])}</h3>
        <p class="d lede" style="color:inherit;opacity:.75">${esc(c[1])}</p>
        <div class="art photo"><img src="${esc(c[3])}" alt="${esc(c[4])}" width="1200" height="750" loading="lazy" decoding="async"></div>
      </article>`;
    }).join("");
  };

  const ccardHTML = (c, i = 0) => {
    const s = studioBy(c.studio);
    return `<a class="ccard" href="${caseHref(c)}" data-reveal style="--d:${i}">
      ${cart(c, c.slug, false)}
      <div class="meta"><span class="tag">${esc(c.industry)}</span><span class="tag">${esc(s.name)}</span></div>
      <div class="cc"><h3>${esc(c.title)}</h3><p>${esc(c.line)}</p></div>
      <span class="go">${I.arrow}</span></a>`;
  };
  R.caseCarousel = el => { el.innerHTML = SF.cases.map(ccardHTML).join(""); };

  const summitCard = sm => `<article class="feature am" data-reveal>
        <a class="feature-link" href="event.html" aria-label="Experience Summit, ${esc(sm.city)}, ${esc(sm.when)}"></a>
        <div class="am-band"><b>Experience Summit</b><i></i><span>${esc(sm.when)} · ${esc(sm.city)}</span></div>
        <div class="am-copy">
          <h3>Design is more than what meets the eye.</h3>
          <p class="am-sub">All that. &amp;more.</p>
          <div class="am-days"><span class="d1">Day 1 · 29 Jan · Live proof</span><span class="d2">Day 2 · 30 Jan · Design Stories</span></div>
          <div class="am-foot"><img src="assets/andmore/logo-black.png" alt="&amp;more" width="44" height="63"><p>Hosted by the USI Experience Design team<br>for USI leaders</p>${btn("event.html", "See the Summit")}</div>
        </div>
        <div class="am-art" aria-hidden="true"><img src="assets/andmore/amp.png" alt="" width="643" height="721" loading="lazy" decoding="async"><span class="am-eye"><i></i></span></div>
      </article>`;
  R.summitCard = el => { el.innerHTML = summitCard(SF.summit); };
  R.homeNews = el => {
    const sm = SF.summit;
    el.innerHTML = `${sm ? summitCard(sm) : ""}
      <div style="margin-top:clamp(28px,4vw,56px)">${SF.posts.filter(p => p.type !== "Event").slice(0, 3).map(postHTML).join("")}</div>`;
  };

  const postHref = p => (p.type === "Event" ? "event.html" : `article.html?a=${p.slug}`);
  const postHTML = p => `<a class="post" href="${postHref(p)}" data-reveal><span class="date">${esc(p.date)}</span><h3>${esc(p.title)}</h3><span class="tags"><span class="tag"><span class="di" data-ico="${TYPE_ICONS[p.type]}"></span>${p.type}</span><span class="tag">${esc(studioBy(p.studio).name)}</span></span><p>${esc(p.dek)}</p></a>`;

  R.statGrid = el => {
    el.innerHTML = SF.stats.map((s, i) => `<div data-reveal style="--d:${i % 4}"><span class="ico-line" data-ico="${STAT_ICONS[i]}"></span><div class="num" data-count="${esc(s[0])}">${esc(s[0])}</div><p class="label">${esc(s[1])}</p></div>`).join("");
  };
  R.splitBar = el => {
    const cols = ["#c6f31e", "#a8d312", "#f3f2ea", "#b9b8ab", "#7d7d73", "#4a4a44", "#2a2a26"], tot = SF.studios.reduce((a, s) => a + s.count, 0);
    el.innerHTML = SF.studios.map((s, i) => `<span style="flex:${s.count};background:${cols[i]};color:${i < 4 ? "#0b0b0a" : "#fff"};transition-delay:${i * 90}ms">${esc(s.name)} ${s.count}</span>`).join("");
    el.dataset.total = tot;
  };

  /* About: leadership. One card per studio lead. The lead's own name is not in the site data yet, so the card shows the studio ("Mumbai.") and the role ("Studio lead.");
     when a real name is added to the studio's `lead.name` in data.js it shows here as the first name, with the studio in the role line. */
  R.aboutLeadership = el => {
    const tones = ["on-lime", "on-paper", "on-grey", "on-white"];
    /* stand-in portraits (assets/people/leader-N.jpg, in the order of the studios list): stock photographs until each studio lead's own photo arrives */
    el.innerHTML = SF.studios.map((s, i) => {
      const lead = s.lead || {}, named = lead.name && !/^studio lead$/i.test(lead.name), big = named ? lead.name.split(" ")[0] : s.name, role = named ? `Studio lead, ${s.name}.` : "Studio lead.";
      return `<article class="ldr-card ${i % 2 ? "tall" : ""}"><div class="ldr-ph ${tones[i % tones.length]}" ><img src="assets/people/leader-${i + 1}.jpg" alt="Stand-in portrait for the ${esc(s.name)} studio lead" width="800" height="900" loading="lazy" decoding="async"></div><h3>${esc(big)}.</h3><p>${esc(role)}</p></article>`;
    }).join("");
    const next = document.getElementById("leadNext");
    if (next) next.addEventListener("click", () => {
      const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8, w = ($(".ldr-card", el) || { offsetWidth: 300 }).offsetWidth;
      el.scrollTo({ left: end ? 0 : el.scrollLeft + w * 1.6, behavior: "smooth" });
    });
  };

  /* Home: leadership, everyone out at once. Every leader has a portrait card; no filter, no studio or city attached. The cards stand in a staggered grid you scroll down through.
     Names and roles are [bracketed] placeholders until the real ones are supplied; portraits are stand-ins (assets/people/leader-N.jpg). */
  R.homeLeadership = el => {
    const tones = ["on-lime", "on-paper", "on-grey", "on-white"], where = slug => { const s = SF.studios.find(x => x.slug === slug); return s ? s.name : ""; };
    el.innerHTML = `<div class="hl-wrap">${SF.leaders.map((l, i) => `<article class="hl-card" style="--i:${i}" data-reveal><div class="hl-ph ${tones[i % tones.length]}"><img src="assets/people/leader-${i + 1}.jpg" alt="Stand-in portrait of a leader" width="800" height="900" loading="lazy" decoding="async"></div><h3>${esc(l.name)}</h3><p>${esc(l.role)}</p><span class="hl-loc">${icon("pin", 15)}${esc(where(l.studio))}</span></article>`).join("")}</div>`;
  };

  /* About: the studios, kept simple: name, tagline, photos, designer count and place (stand-in photos until each studio sends its own) */
  const AS_PHOTOS = ["assets/photos/who-1.jpg", "assets/photos/ritual-1.jpg", "assets/photos/who-2.jpg", "assets/photos/ritual-2.jpg", "assets/photos/who-3.jpg", "assets/photos/ritual-3.jpg"];
  R.aboutStudios = el => {
    const N = SF.studios.length, pad = v => String(v).padStart(2, "0");
    const leadersOf = slug => (SF.leaders || []).map((l, k) => ({ ...l, k })).filter(l => l.studio === slug);
    const arrow = { prev: "M16 10H4M9 5l-5 5 5 5", next: "M4 10h12M11 5l5 5-5 5" };
    const btn = (d, label, dir) => `<button class="round" type="button" data-dir="${dir}" aria-label="${label}"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg></button>`;
    el.innerHTML = `<div class="astc" role="group" aria-roledescription="carousel" aria-label="The studios, one after another"><div class="astc-sticky">
      <div class="astc-bar"><div class="astc-tabs" role="tablist">${SF.studios.map((s, i) => `<button type="button" role="tab" class="astc-tab${i === 0 ? " on" : ""}" data-i="${i}" aria-selected="${i === 0}"><span>${pad(i + 1)}</span>${esc(s.name)}</button>`).join("")}</div>
        <div class="astc-ctrl"><span class="astc-count" aria-live="polite"><b id="astNow">01</b> / ${pad(N)}</span><div class="ctrls">${btn(arrow.prev, "Previous studio", "prev")}${btn(arrow.next, "Next studio", "next")}</div></div></div>
      <div class="astc-track" tabindex="0" aria-label="Studios, use the arrow keys to move between them">${SF.studios.map((s, i) => {
        const ph = AS_PHOTOS.map((u, k) => AS_PHOTOS[(k + i * 2) % AS_PHOTOS.length]);   // a different first picture for each studio
        const ldrs = leadersOf(s.slug);
        return `<article class="ast" id="studio-${s.slug}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${N}: ${esc(s.name)}">
          <div class="ast-photos" role="img" aria-label="Photos of the ${esc(s.name)} studio at work, changing slowly">${ph.map((u, k) => `<img class="${k === 0 ? "on" : ""}" src="${u}" alt="" loading="lazy" decoding="async">`).join("")}</div>
          <div class="ast-info">
            <p class="ast-n">Studio ${pad(i + 1)}</p>
            <h3 class="ast-name">${esc(s.name)}</h3>
            <p class="ast-line">${esc(s.line)}</p>
            <dl class="ast-facts"><div><dt>Designers</dt><dd>${s.count}</dd></div>${s.where ? `<div><dt>Where</dt><dd>${esc(s.where)}</dd></div>` : ""}</dl>
            ${ldrs.length ? `<div class="ast-ldr"><p class="ast-ldr-h">Studio leadership</p><ul>${ldrs.map(l => `<li><img src="assets/people/leader-${l.k + 1}.jpg" alt="" width="72" height="72" loading="lazy" decoding="async"><div><b>${esc(l.name)}</b><span>${esc(l.role)}</span></div></li>`).join("")}</ul></div>` : ""}
          </div></article>`; }).join("")}</div></div></div>`;
    const root = $(".astc", el), track = $(".astc-track", el), tabs = $$(".astc-tab", el), now = $("#astNow", el), slides = $$(".ast", el), calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let idx = 0;
    /* On wide screens the carousel is pinned while you scroll: each stretch of scrolling slides the next studio in, so simply carrying on scrolling moves through all seven,
       and then the page carries on. The arrows and tabs scroll to a studio too. On tablets and phones it is a plain swipeable carousel. */
    const pinned = !calm && matchMedia("(min-width: 1001px)").matches;
    const setIdx = i => { if (i === idx) return; idx = i; tabs.forEach((t, k) => { t.classList.toggle("on", k === i); t.setAttribute("aria-selected", String(k === i)); }); now.textContent = pad(i + 1); const on = tabs[i]; if (on && on.parentNode.scrollWidth > on.parentNode.clientWidth) on.parentNode.scrollTo({ left: on.offsetLeft - 20, behavior: calm ? "auto" : "smooth" }); };
    const span = () => Math.max(1, root.offsetHeight - innerHeight);
    const yFor = i => root.getBoundingClientRect().top + scrollY + (Math.max(0, Math.min(N - 1, i)) / (N - 1)) * span();
    const goTo = (i, instant) => {
      if (pinned) { if (i > N - 1) { scrollTo({ top: root.getBoundingClientRect().bottom + scrollY - innerHeight * 0.1, behavior: calm ? "auto" : "smooth" }); return; } scrollTo({ top: yFor(Math.max(0, i)), behavior: calm || instant ? "auto" : "smooth" }); return; }
      i = (i + N) % N; track.scrollTo({ left: i * track.clientWidth, behavior: calm || instant ? "auto" : "smooth" });
    };
    let tk = 0;
    if (pinned) {
      root.classList.add("pinned"); root.style.setProperty("--n", N);
      const soft = x => x * x * (3 - 2 * x);
      let cur = 0, tgt = 0, raf = 0, last = 0;
      const read = () => { const r = root.getBoundingClientRect(); return Math.max(0, Math.min(1, -r.top / span())) * (N - 1); };
      const paint = () => { const W = track.clientWidth, i = Math.min(N - 2, Math.floor(cur)), f = cur - i, pos = i + soft(Math.max(0, Math.min(1, (f - 0.35) / 0.65))); track.scrollLeft = pos * W; slides.forEach((sl, k) => { sl.style.visibility = Math.abs(k - pos) < 0.995 ? "" : "hidden"; }); };   // a slide that is wholly off screen is hidden, so no sliver of its neighbour shows at the edge
      const loop = now => { raf = 0; const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; tgt = read(); cur += (tgt - cur) * (1 - Math.exp(-dt * 8)); if (Math.abs(tgt - cur) < 0.0006) cur = tgt; paint(); setIdx(Math.round(Math.max(0, Math.min(N - 1, tgt)))); if (cur !== tgt) raf = requestAnimationFrame(loop); };
      const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
      addEventListener("scroll", kick, { passive: true }); addEventListener("resize", () => { cur = tgt = read(); paint(); });
      cur = tgt = read(); paint();
    } else {
      track.addEventListener("scroll", () => { if (tk) return; tk = requestAnimationFrame(() => { tk = 0; setIdx(Math.max(0, Math.min(N - 1, Math.round(track.scrollLeft / Math.max(1, track.clientWidth))))); }); }, { passive: true });
      addEventListener("resize", () => goTo(idx, true));
    }
    $$("[data-dir]", el).forEach(b => b.addEventListener("click", () => goTo(idx + (b.dataset.dir === "next" ? 1 : -1))));
    tabs.forEach((t, i) => t.addEventListener("click", () => goTo(i)));
    track.addEventListener("keydown", e => { if (e.key === "ArrowRight") { e.preventDefault(); goTo(idx + 1); } else if (e.key === "ArrowLeft") { e.preventDefault(); goTo(idx - 1); } });
    /* each studio shows one large photo that keeps changing: the next picture fades in over the last while it settles from a slight zoom */
    if (!calm) $$(".ast-photos", el).forEach((box, bi) => {
      const imgs = $$("img", box); let cur = 0, timer = 0, on = false;
      if (imgs.length < 2) return;
      const step = () => { const nx = (cur + 1) % imgs.length; imgs[nx].classList.add("on"); imgs[cur].classList.remove("on"); cur = nx; };
      const start = () => { if (!timer && on && !document.hidden) timer = setInterval(step, 3800); };
      const stop = () => { clearInterval(timer); timer = 0; };
      new IntersectionObserver(es => { on = es[0].isIntersecting; if (on) setTimeout(start, 500 + bi * 240); else stop(); }, { threshold: 0.55 }).observe(box);
      document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
    });
    /* arriving from a studio link (about.html#studio-pune): open the carousel on that studio, and bring it into view */
    const fromHash = () => {
      const m = location.hash.match(/^#studio-(.+)$/); if (!m) return;
      const k = SF.studios.findIndex(s => s.slug === m[1]); if (k < 0) return;
      const bring = () => { if (pinned) { goTo(k, true); return; } goTo(k, true); setIdx(k); const r = el.getBoundingClientRect(); scrollTo({ top: r.top + scrollY - 90, behavior: "auto" }); };
      requestAnimationFrame(bring); addEventListener("load", () => { setTimeout(bring, 150); setTimeout(bring, 800); }, { once: true });
    };
    fromHash(); addEventListener("hashchange", fromHash);
  };

  R.moves = el => cardsPanel(el, `The four <span class="hl">moves.</span>`);

  R.capList = el => {
    el.innerHTML = SF.capabilities.map((c, i) => { const cs = caseBy(c[2]); return `<div class="cap" data-reveal><span class="n row" style="gap:12px;flex-wrap:nowrap"><span class="ico-badge sm" data-ico="${CAP_ICONS[i]}"></span>${String(i + 1).padStart(2, "0")}</span><h3>${c[0]}.</h3><p class="body">${c[1]}</p>${cs ? `<a class="link-arrow" href="${caseHref(cs)}">${esc(cs.title)}</a>` : ""}</div>`; }).join("");
  };

  /* Work index with filters */
  R.work = el => {   /* just the list: the Industry / Studio / Capability filters are taken out */
    el.innerHTML = `<div class="wgrid" id="wgrid">${SF.cases.map(ccardHTML).join("")}</div>`;
    $$("#wgrid [data-reveal]").forEach(e => e.classList.add("in"));
  };

  /* Case study page */
  document.addEventListener("click", e => { if (e.target.closest && e.target.closest(".case-close")) { try { sessionStorage.setItem("sf_restore", "1"); } catch (er) {} } }, true);   // the close button asks the home page to restore its scroll spot
  R.case = el => {
    /* One skeleton, many skins: the page is laid out the same for every project, and dressed in that project's own design system (css/case.css, SF.cases[].skin / .ds). */
    const c = caseBy(qs.get("c")) || SF.cases[0], s = studioBy(c.studio), idx = SF.cases.indexOf(c), nx = SF.cases[(idx + 1) % SF.cases.length], ds = c.ds || {};
    document.title = `${c.title} — Studiofy`;
    document.documentElement.dataset.cs = c.skin || "site";
    const n2 = i => String(i).padStart(2, "0"), roles = String(c.team || "").split(",").map(r => r.trim()).filter(Boolean);
    /* the numbers, drawn. ["bars", before, after] two bars to scale; ["ring", percent]; ["dots", count] */
    const viz = (v, n) => !v ? "" : v[0] === "bars" ? `<div class="cx-viz bars" aria-hidden="true"><i style="--w:${(v[1] / Math.max(v[1], v[2]) * 100).toFixed(1)}%"><em>${esc(v[3] || n[0])}</em></i><i class="b" style="--w:${Math.max(2.5, v[2] / Math.max(v[1], v[2]) * 100).toFixed(1)}%"><em>${esc(v[4] || n[1] || n[0])}</em></i></div>`
      : v[0] === "ring" ? `<div class="cx-viz ring" aria-hidden="true"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" pathLength="100"/><circle class="v" cx="60" cy="60" r="50" pathLength="100" style="--v:${v[1]}"/></svg></div>`
      : `<div class="cx-viz dots" aria-hidden="true">${Array.from({ length: v[1] }, (_, k) => `<i style="--k:${k}"></i>`).join("")}</div>`;
    const sec = (n, name, body, wide) => `<section class="cx-sec${wide ? " wide" : ""}"><div class="cx-wrap"><div data-reveal><span class="cx-lab"><b>${n2(n)}</b>${name}</span></div><div>${body}</div></div></section>`;
    el.innerHTML = `<div class="cx-bar" aria-hidden="true"><i></i></div><div class="cx-chap" aria-hidden="true"></div><article class="cx">
    <header class="cx-hero"><div class="cx-wrap">
      <div><p class="crumbs"><a href="work.html">Work</a> ${I.arrow} <span>${esc(c.industry)}</span></p><span class="cx-lab" data-reveal><b>Case study</b>${esc(c.industry)} · ${esc(s.name)}</span>
        <h1 data-reveal>${esc(c.title)}</h1><p class="cx-line" data-reveal style="--d:1">${esc(c.line)}</p></div>
      <figure class="cx-pic" data-reveal style="--d:1"><img src="assets/cases/${c.slug}.jpg" alt="" decoding="async"></figure>
    </div>
    <div class="cx-wrap"><dl class="cx-facts" data-reveal><div><dt>Client</dt><dd>${esc(c.client)}</dd></div><div><dt>Industry</dt><dd>${esc(c.industry)}</dd></div><div><dt>Studio</dt><dd>${esc(s.name)}</dd></div><div><dt>Duration</dt><dd>${c.weeks} weeks</dd></div><div><dt>Capabilities</dt><dd>${esc((c.caps || []).join(", "))}</dd></div></dl>
      <ul class="cx-top" aria-label="Results">${c.numbers.map((n, i) => `<li data-reveal style="--d:${i}"><strong>${esc(n[1] || n[0])}</strong><span>${esc(n[2])}${n[1] ? `, from ${esc(n[0])}` : ""}</span></li>`).join("")}</ul></div></header>
    ${sec(1, "The problem", `<p class="cx-big" data-reveal>${esc(c.problem || c.brief)}</p><p class="cx-ask" data-reveal style="--d:1"><b>The brief.</b> ${esc(c.brief)}</p>`)}
    ${sec(2, "What we found", `<p class="cx-big" data-reveal>${esc(c.found)}</p>`)}
    ${sec(3, "The solution", `<p class="cx-big" data-reveal>${esc(c.solution || "")}</p><ol class="cx-sol">${c.made.map((m, i) => `<li data-reveal style="--d:${i}"><i>${n2(i + 1)}</i><h3>${esc(m[0])}</h3><p>${esc(m[1])}</p></li>`).join("")}</ol>`, true)}
    ${sec(4, "The screens", `<div class="cx-shots">${c.made.map((m, i) => `<figure class="cx-shot" data-reveal style="--d:${i}"><div class="f"><img src="assets/cases/${c.slug}-${i + 1}.jpg" alt="" loading="lazy" decoding="async"></div><figcaption><b>${n2(i + 1)}</b>${esc(m[0])}</figcaption></figure>`).join("")}</div>`, true)}
    ${ds.colors ? sec(5, "The design system", `<h2 data-reveal>${esc(ds.name)}.</h2><div class="cx-ds">
        <div data-reveal><span class="cx-lab">Colour</span><div class="cx-sw">${ds.colors.map(k => `<span><i style="--c:${k[1]}"></i><em>${esc(k[0])}</em>${k[1]}</span>`).join("")}</div></div>
        <div data-reveal style="--d:1"><span class="cx-lab">Type</span><p class="cx-aa">Aa</p><p class="cx-type"><b>${esc(ds.type[0])}.</b> ${esc(ds.type[1])}</p></div>
        <div data-reveal style="--d:2"><span class="cx-lab">Shape</span><div class="cx-ui"><span class="cx-btn">Continue</span><span class="cx-btn g">Back</span><span class="cx-chip">${esc(c.industry)}</span><span class="cx-field">A field, at rest</span></div><p class="cx-type">${esc(ds.shape)}</p></div>
      </div>`, true) : ""}
    ${sec(ds.colors ? 6 : 5, "What changed", `<div class="cx-nums">${c.numbers.map((n, i) => `<div class="cx-num" data-reveal style="--d:${i}"><span class="cx-lab">${esc(n[2])}</span>${viz((c.viz || [])[i], n)}<div>${n[1] ? `<s>${esc(n[0])}</s><strong>${esc(n[1])}</strong>` : `<strong>${esc(n[0])}</strong>`}</div></div>`).join("")}</div>`, true)}
    ${sec(ds.colors ? 7 : 6, "The team", `<ul class="cx-team" data-reveal>${roles.map((r, i) => `<li><i>${n2(i + 1)}</i>${esc(r.charAt(0).toUpperCase() + r.slice(1))}</li>`).join("")}</ul><p class="cx-ask" data-reveal style="--d:1">${esc(s.name)} studio, ${c.weeks} weeks.</p>`)}
    <section class="cx-band"><div class="cx-wrap"><span class="cx-lab" data-reveal>In their words</span><p class="cx-quote" data-reveal>“${esc(c.quote[0])}”</p><p class="cx-by" data-reveal style="--d:1">${esc(c.quote[1])}</p></div></section>
    <div class="cx-wrap" style="padding-top:clamp(40px,6vw,90px)"><a class="cx-next" href="${caseHref(nx)}"><span class="cx-lab">Next case study</span><h2>${esc(nx.title)}</h2></a><p class="cx-more"><a href="work.html">More work</a></p></div>
    </article>`;
    /* the reading bar along the top, and the chapter you are in at the bottom left */
    const bar = $(".cx-bar i", el), chap = $(".cx-chap", el), secs = $$(".cx-sec", el);
    const onRead = () => { const h = document.documentElement, max = h.scrollHeight - innerHeight; bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`; let cur = null; secs.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * 0.5) cur = s; }); const t = cur ? $(".cx-lab", cur).textContent : ""; if (chap.textContent !== t) chap.textContent = t; chap.classList.toggle("on", !!t); };
    addEventListener("scroll", onRead, { passive: true }); onRead();
  };

  /* Studio page */
  R.studio = el => {
    const s = studioBy(qs.get("s")) || SF.studios[0], i = SF.studios.indexOf(s), nx = SF.studios[(i + 1) % SF.studios.length];
    document.title = `${s.name} studio — Studiofy`;
    const myCases = SF.cases.filter(c => c.studio === s.slug), myPosts = SF.posts.filter(p => p.studio === s.slug);
    const crew = Array.from({ length: Math.min(s.count, 24) }, (_, k) => ({ d: SF.disciplines[k % 9], k }));
    el.innerHTML = `
    <section class="arrival"><canvas id="motif" data-motif="${s.motif}" aria-hidden="true"></canvas>
      <p class="stopno" data-reveal><span class="tag" style="background:var(--lime);color:var(--ink);box-shadow:none">Studio ${String(s.n).padStart(2, "0")}</span><span class="small">${esc(s.name)}</span></p>
      <h1 class="display split" style="font-size:clamp(3.4rem,13vw,14rem)">${esc(s.name)} <span class="dot">studio.</span></h1>
      <p class="lede" style="margin-top:26px;color:#fff;max-width:26ch" data-reveal>${esc(s.line)}</p>
    </section>
    <section class="words3" id="words3"><div class="pin">${s.words.map(w => `<span class="wd">${esc(w)}</span>`).join("")}</div></section>
    <section class="section wrap"><div class="two"><h2 class="h-lg split">What we do here.</h2><div class="stack"><p class="lede" data-reveal style="max-width:42ch;color:#fff">${esc(s.what)}</p>
      <div class="chips" data-reveal>${[...s.caps, ...s.industries].map(t => `<span class="tag">${esc(t)}</span>`).join("")}</div></div></div>
      <div class="three" style="margin-top:clamp(36px,5vw,70px)">${myCases.length ? myCases.map(ccardHTML).join("") : '<p class="body">Case studies from this studio are on their way. In the meantime, <a class="link-arrow" href="work.html">see the work from every studio</a>.</p>'}</div></section>
    <section class="section wrap panel on-paper" style="padding-block:clamp(48px,7vw,110px);margin-inline:calc(var(--gutter)*.5);padding-inline:var(--gutter)"><h2 class="h-lg split">The crew.</h2><p class="body" style="margin-top:14px">${s.count} people, nine disciplines, one very long table.</p>
      <div class="ldr-card" style="margin-top:36px;box-shadow:inset 0 0 0 1px rgba(11,11,10,.18)" data-reveal><div class="person">${art("lead" + s.slug, ["#0b0b0a", "#c6f31e", "#2a2a26", "#f3f2ea"], false)}<span class="nm">${esc(s.lead.name)}</span></div><div class="stack"><p class="h-md">${esc(s.lead.name)}</p><p class="small">${esc(s.lead.role)}</p><p class="lede" style="color:var(--ink)">${esc(s.lead.line)}</p></div></div>
      <div class="filters" style="margin:36px 0 18px" id="crewFilters"><button class="chip" aria-pressed="true" data-d="">Everyone</button>${SF.disciplines.map(d => `<button class="chip" aria-pressed="false" data-d="${esc(d)}">${esc(d)}</button>`).join("")}</div>
      <div class="photos" id="crew">${crew.map(p => `<div class="person" tabindex="0" data-d="${esc(p.d)}">${art(s.slug + "p" + p.k, ["#1e1e1b", "#c6f31e", "#3a3a35", "#f3f2ea"], false)}<span class="nm">${esc(p.d)}<br><small>${esc(s.name)} studio</small></span></div>`).join("")}</div>
      <p class="small" style="margin-top:16px">${s.count > 24 ? `Showing 24 of ${s.count} people.` : ""}</p></section>
    <section class="section wrap"><h2 class="h-lg split">How we live.</h2><div class="three" style="margin-top:clamp(28px,4vw,56px)">${s.rituals.map((r, k) => `<div class="ritual" data-reveal style="--d:${k};background:var(--surface-2)">${s.slug === "pune" ? `<div class="art photo mono"><img src="assets/photos/ritual-${k + 1}.jpg" alt="" loading="lazy"></div>` : art(s.slug + "r" + k, ["#1e1e1b", "#c6f31e", "#3a3a35", "#f3f2ea"])}<div><span class="ico-badge sm" style="margin-top:20px" data-ico="${["coffee", "chat", "mountain"][k]}"></span><h3 class="h-sm" style="margin-top:14px">${esc(r[0])}</h3><p class="small" style="margin-top:6px">${esc(r[1])}</p></div></div>`).join("")}</div></section>
    <section class="section tight"><div class="snap on-lime" data-reveal>
      <div class="snap-cell"><span class="ico-badge" data-ico="users"></span><div><div class="num" data-count="${s.count}">${s.count}</div><p>designers</p></div></div>
      <div class="snap-cell"><span class="ico-badge" data-ico="layers"></span><div><div class="num" data-count="9">9</div><p>disciplines</p></div></div>
      <div class="snap-cell"><span class="ico-badge" data-ico="award"></span><div><div class="snap-big">${esc(s.lead.name)}</div><p>${esc(s.lead.role)}</p></div></div>
      <div class="snap-cell"><span class="ico-badge" data-ico="target"></span><div><div class="snap-big">${esc(s.caps.join(", ") || "Design")}</div><p>What this studio leads</p></div></div>
    </div></section>
    <section class="section" style="padding-inline:0"><div class="wrap" style="display:flex;justify-content:space-between;align-items:end;margin-bottom:34px"><h2 class="h-lg split">Checkpoints.</h2><span class="small">Scroll sideways</span></div><div class="checks" id="checks">${s.checkpoints.map(c => `<article class="check" data-reveal><p class="yr">${esc(c[0])}</p>${art(s.slug + c[1], ["#1e1e1b", "#c6f31e", "#3a3a35", "#f3f2ea"])}<h3 class="h-sm">${esc(c[1])}</h3><p class="small" style="margin-top:6px">${esc(c[2])}</p></article>`).join("")}</div></section>
    <section class="section wrap"><h2 class="h-lg split">In numbers.</h2><div class="numgrid" style="margin-top:36px">${s.stats.map((t, k) => `<div data-reveal style="--d:${k}"><div class="num" data-count="${esc(t[0])}">${esc(t[0])}</div><p class="label">${esc(t[1])}</p></div>`).join("")}</div></section>
    <section class="section wrap"><h2 class="h-lg split">From the studio.</h2><div style="margin-top:36px">${(myPosts.length ? myPosts : SF.posts.slice(0, 2)).slice(0, 3).map(postHTML).join("")}</div></section>
    <section class="section tight wrap"><div class="two"><h2 class="h-lg split">Good to know.</h2><dl class="stack" style="margin:0"><div><dt class="small"><span class="di" data-ico="pin"></span>Where</dt><dd class="h-sm" style="margin:2px 0 0">${esc(s.where)}</dd></div><div><dt class="small"><span class="di" data-ico="calendar"></span>Drop in</dt><dd class="h-sm" style="margin:2px 0 0">${esc(s.drop)}</dd></div><div><dt class="small"><span class="di" data-ico="user"></span>Ask for</dt><dd class="h-sm" style="margin:2px 0 0">${esc(s.ask)}</dd></div><a class="link-arrow" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Deloitte " + (s.mapQ || ""))}" target="_blank" rel="noopener">Open in maps</a></dl></div></section>
    <div class="wrap section tight"><a class="next-stop on-lime" href="${studioHref(nx)}"><p class="small" style="color:rgba(11,11,10,.7)">Next studio</p><h2 class="h-xl" style="margin-top:8px">${esc(nx.name)}</h2><p class="lede" style="color:rgba(11,11,10,.8);margin-top:10px">${esc(nx.line)} Meet the next studio.</p><span class="go">${I.arrow}</span></a></div>`;

    /* crew filter */
    const chips = $$("#crewFilters .chip");
    chips.forEach(ch => ch.addEventListener("click", () => { chips.forEach(c => c.setAttribute("aria-pressed", c === ch)); $$("#crew .person").forEach(p => p.classList.toggle("dim", !!ch.dataset.d && p.dataset.d !== ch.dataset.d)); }));
  };

  /* News feed */
  R.news = el => {
    const types = ["All", "News", "Event", "Article", "Recognition"];
    el.innerHTML = `<div class="filters" id="nf">${types.map((t, i) => `<button class="chip" aria-pressed="${i === 0}" data-t="${t}">${t === "All" || t === "News" ? t : t === "Recognition" ? t : t + "s"}</button>`).join("")}<select id="ns" aria-label="Studio"><option value="">All studios</option>${SF.studios.slice(0, 4).map(s => `<option value="${s.slug}">${esc(s.name)}</option>`).join("")}</select></div><div id="nlist" style="margin-top:28px"></div>`;
    let t = "All";
    const draw = () => { const st = $("#ns").value; const l = SF.posts.filter(p => (t === "All" || p.type === t) && (!st || p.studio === st)); $("#nlist").innerHTML = l.length ? l.map(postHTML).join("") : `<p class="empty">Nothing here yet. Check back soon.</p>`; $$("#nlist [data-reveal]").forEach(e => e.classList.add("in")); };
    $$("#nf .chip").forEach(c => c.addEventListener("click", () => { t = c.dataset.t; $$("#nf .chip").forEach(x => x.setAttribute("aria-pressed", x === c)); draw(); }));
    $("#ns").addEventListener("change", draw); draw(); dsSelect($("#ns"));
  };

  /* Article body, edited at /admin: one paragraph per item. "## " starts a heading, "> " a pull quote. */
  const articleBody = p => (p.body && p.body.length ? p.body : [p.dek]).map(t => {
    t = String(t); if (t.startsWith("## ")) return `<h3>${esc(t.slice(3))}</h3>`;
    if (t.startsWith("> ")) return `<blockquote data-reveal>${esc(t.slice(2))}</blockquote>`;
    return `<p data-reveal>${esc(t)}</p>`; }).join("");
  /* Article page */
  R.article = el => {
    const p = SF.posts.find(x => x.slug === qs.get("a")) || SF.posts[0], s = studioBy(p.studio);
    document.title = `${p.title} — Studiofy`;
    el.innerHTML = `
    <section class="page-head" style="padding-bottom:30px"><p class="crumbs" style="position:static;margin-bottom:28px"><a href="news.html">News & events</a> ${I.arrow} <span>${p.type}</span></p>
      <h1 class="display split" style="font-size:clamp(3rem,9vw,9.4rem);max-width:13ch">${esc(p.title)}</h1>
      <p class="lede" style="margin-top:28px;color:#fff;max-width:36ch" data-reveal>${esc(p.dek)}</p>
      <div class="row" style="margin-top:32px" data-reveal><span class="date" style="color:var(--lime);font-weight:500">${esc(p.date)}</span>${p.author ? `<span class="tag">${esc(p.author)}</span>` : ""}${p.read ? `<span class="tag">${p.read}</span>` : ""}<a class="tag" href="${studioHref(s)}">${esc(s.name)} studio</a></div></section>
    <div class="wrap" style="margin-block:24px 60px"><div class="panel" style="aspect-ratio:21/9;margin:0">${art(p.slug, ["#151513", "#c6f31e", "#2a2a26", "#f3f2ea"], false)}</div></div>
    <article class="article-body">${articleBody(p)}</article>
    <div class="wrap section tight">${btn("news.html", "All news & events", "ghost")}</div>`;
  };

  $$("[data-render]").forEach(el => { const f = R[el.dataset.render]; if (f) f(el); });
  $$("[data-ico]").forEach(el => { if (!el.firstElementChild || !el.querySelector(".ico")) el.insertAdjacentHTML("afterbegin", icon(el.dataset.ico, el.classList.contains("sm") ? 23 : el.classList.contains("ico-badge") ? 30 : el.classList.contains("ico-line") ? 30 : 16)); });
  const PALS = [["#161614", "#c6f31e", "#2a2a26", "#f3f2ea"], ["#c6f31e", "#0b0b0a", "#a8d312", "#f3f2ea"], ["#2a2a26", "#c6f31e", "#f3f2ea", "#0b0b0a"], ["#1b3a2f", "#c6f31e", "#f3f2ea", "#0b0b0a"]];
  $$("[data-art]").forEach(el => { const [s, p] = el.dataset.art.split("|"); el.insertAdjacentHTML("afterbegin", art(s, PALS[+p || 0], el.dataset.note !== "no")); });

  /* ---------- split headings into masked words ---------- */
  $$(".split").forEach(el => {
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) { frag.append(" "); return; } const w = document.createElement("span"); w.className = "w"; w.innerHTML = `<span style="--i:${i++}">${esc(t)}</span>`; w.firstChild.style.setProperty("--i", i); frag.append(w); });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains("w")) {
          if (n.children.length && !n.classList.contains("hl")) walk(n);
          else { const w = document.createElement("span"); w.className = "w"; n.replaceWith(w); const inner = document.createElement("span"); inner.style.setProperty("--i", i++); inner.append(n); w.append(inner); }
        }
      });
    };
    walk(el);
    if (el.matches(".display, .h-xl") && !el.classList.contains("stat-title")) {
      const ws = el.querySelectorAll(".w > span"), last = ws[ws.length - 1];
      if (last && last.lastChild && last.lastChild.nodeType === 3 && /\.$/.test(last.lastChild.textContent)) { last.lastChild.textContent = last.lastChild.textContent.slice(0, -1); const d = document.createElement("span"); d.className = "fstop"; d.textContent = "."; last.append(d); }
    }
  });

  /* ---------- marquees ---------- */
  $$("[data-marquee]").forEach(el => {
    const items = el.dataset.marquee.split("|");
    const seq = items.map(t => `<span>${t}<span style="display:inline-flex">${I.star}</span></span>`).join("");
    el.innerHTML = `<div class="track">${seq}${seq}${seq}${seq}</div>`;
    el.setAttribute("aria-hidden", "true");
  });

  /* ---------- reveal + counters ---------- */
  const countEl = el => {
    if (el._counted) return; el._counted = true;
    const raw = el.dataset.count, n = parseFloat(raw.replace(/,/g, ""));
    if (isNaN(n)) return;
    const suf = raw.replace(/[0-9.,]/g, ""), comma = raw.includes(","), t0 = performance.now(), dur = 1700;
    const fmt = v => (comma ? Math.round(v).toLocaleString("en-US") : Math.round(v)) + suf;
    if (reduce) { el.textContent = fmt(n); return; }
    const tick = t => { const p = clamp((t - t0) / dur), e = p === 1 ? 1 : 1 - Math.pow(2, -10 * p); el.textContent = fmt(n * e); if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  };
  $$("[data-count]").forEach(el => { const n = parseFloat(el.dataset.count.replace(/,/g, "")); if (!isNaN(n) && !reduce) el.textContent = el.dataset.count.replace(/[0-9]/g, "0"); });
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in"); io.unobserve(e.target);
    $$("[data-count]", e.target).forEach(countEl); if (e.target.matches("[data-count]")) countEl(e.target);
  }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  const observeAll = () => $$("[data-reveal]:not(.in), .split:not(.in), .splitbar:not(.in), [data-count]:not(.counted)").forEach(el => { if (el.matches("[data-count]")) el.classList.add("counted"); io.observe(el); });
  observeAll();

  /* ---------- drag-to-scroll lists ---------- */
  $$(".carousel, .checks").forEach(c => {
    let down = false, sx = 0, sl = 0, moved = 0;
    c.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") return; down = true; sx = e.clientX; sl = c.scrollLeft; moved = 0; });
    addEventListener("pointermove", e => { if (!down) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); if (moved > 6) c.classList.add("dragging"); c.scrollLeft = sl - dx; });
    addEventListener("pointerup", () => { down = false; setTimeout(() => c.classList.remove("dragging"), 0); });
  });
  $$("[data-scroll]").forEach(b => b.addEventListener("click", () => { const c = $(b.dataset.scroll); c.scrollBy({ left: (b.dataset.dir === "next" ? 1 : -1) * c.clientWidth * 0.6, behavior: "smooth" }); }));

  /* ---------- scroll-driven bits ---------- */
  const stackCards = $$(".scard"), moves = $(".moves"), road = $("#road"), words3 = $("#words3"), manifesto = $$(".manifesto p"), hdr = $("#hdr"), heroEl = $(".hero");
  let ticking = false;
  function onScroll() {
    const vh = innerHeight;
    if (page === "home" && hdr && !heroEl) { const st = document.getElementById("statement"); const top = innerWidth > 860 && (!st || st.getBoundingClientRect().top > vh * 0.5); hdr.classList.toggle("hide", top); document.documentElement.classList.toggle("sf-top", top); }   /* home: no header until the statement fold has passed */
    if (page === "home" && hdr && heroEl) hdr.classList.toggle("hide", innerWidth > 860 && scrollY < (document.getElementById("intro") && !reduce ? document.getElementById("intro").offsetHeight - vh : heroEl.offsetHeight * 0.55) * 0.97);
    /* stacked cards: read every position first, then write, so the browser lays the page out once per frame instead of once per card.
       The card under the next one dims through a black sheet whose opacity changes (cheap on the GPU), not a brightness filter (a full re-render per card per frame) */
    if (stackCards.length && !reduce) {
      const tops = stackCards.map(c => c.getBoundingClientRect().top), hs = stackCards.map(c => c.offsetHeight);
      stackCards.forEach((c, i) => {
        if (i === stackCards.length - 1) return;
        const ov = clamp(1 - (tops[i + 1] - (84 + i * 14)) / (hs[i] * 0.9));
        const key = ov.toFixed(3); if (c.__ov === key) return; c.__ov = key;
        c.style.transform = `scale(${(1 - ov * 0.05).toFixed(4)})`; c.style.setProperty("--dim", (ov * 0.4).toFixed(3));
      });
    }
    if (moves) { const r = moves.getBoundingClientRect(), p = clamp((vh * 0.78 - r.top) / (r.height + vh * 0.1)); moves.style.setProperty("--p", p.toFixed(3)); $$(".move", moves).forEach((m, i) => m.classList.toggle("on", p > (i + 0.2) / 4)); }
    if (road) {
      const r = road.getBoundingClientRect(), p = clamp((vh * 0.55 - r.top) / r.height);
      $(".road-rail", road).style.setProperty("--p", p.toFixed(3));
      let best = 0, bd = 1e9; const stops = $$(".stop", road);
      stops.forEach((s, i) => { const b = s.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - vh * 0.5); if (d < bd) { bd = d; best = i; } });
      stops.forEach((s, i) => s.classList.toggle("on", i === best));
      $$(".road-rail li", road).forEach((li, i) => { li.classList.toggle("on", i === best); li.classList.toggle("past", i < best); });
      $$(".rail a").forEach((a, i) => a.classList.toggle("on", i === best));
    }
    if (words3) { const r = words3.getBoundingClientRect(), p = clamp(-r.top / (r.height - vh)), idx = Math.min(2, Math.floor(p * 3)); $$(".wd", words3).forEach((w, i) => { w.classList.toggle("on", i === idx); w.classList.toggle("past", i < idx); }); }
    manifesto.forEach(p => p.classList.toggle("lit", p.getBoundingClientRect().top < vh * 0.62));
    ticking = false;
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", onScroll); onScroll();

  /* ---------- studio motif canvas ---------- */
  const cv = $("#motif");
  if (cv && !reduce) {
    const x = cv.getContext("2d"), type = cv.dataset.motif; let w, h, parts = [], vis = true;
    const size = () => { const d = Math.min(2, devicePixelRatio || 1); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * d; cv.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); parts = Array.from({ length: type === "rain" ? 140 : 46 }, () => ({ x: Math.random() * w, y: Math.random() * h, v: 2 + Math.random() * 5, l: 10 + Math.random() * 26, s: 6 + Math.random() * 18 })); };
    size(); addEventListener("resize", size);
    new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis) loop(); }).observe(cv);
    function loop() {
      if (!vis) return;
      x.clearRect(0, 0, w, h);
      if (type === "rain") {
        x.fillStyle = "#151513"; x.beginPath(); x.moveTo(0, h); x.lineTo(0, h * 0.78); [[0.18, 0.62], [0.34, 0.74], [0.52, 0.56], [0.7, 0.72], [0.86, 0.6], [1, 0.74]].forEach(p => x.lineTo(p[0] * w, p[1] * h)); x.lineTo(w, h); x.fill();
        x.strokeStyle = "rgba(198,243,30,.55)"; x.lineWidth = 1.4;
        parts.forEach(p => { x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - 3, p.y + p.l); x.stroke(); p.y += p.v * 1.6; p.x -= 0.5; if (p.y > h) { p.y = -p.l; p.x = Math.random() * w; } });
      } else {
        parts.forEach(p => { x.fillStyle = "rgba(198,243,30,.5)"; x.fillRect(p.x, p.y, p.s * 0.5, p.s * 0.5); p.y -= p.v * 0.18; p.x += Math.sin(p.y / 60) * 0.3; if (p.y < -20) { p.y = h + 10; p.x = Math.random() * w; } });
      }
      requestAnimationFrame(loop);
    }
    loop();
  }

  /* ---------- event page: state switch ---------- */
  if (page === "event") {
    const set = s => { document.body.dataset.state = s; $$(".state-switch button").forEach(b => b.setAttribute("aria-pressed", b.dataset.s === s)); };
    $$(".state-switch button").forEach(b => b.addEventListener("click", () => set(b.dataset.s)));
    set(qs.get("state") || SF.summit.state);
  }

  /* ---------- showreel: one player, three homes (home hero, pinned chip, full-screen modal) ---------- */
  const reelProbe = new Promise(res => { try { const v = document.createElement("video"); v.preload = "metadata"; v.onloadedmetadata = () => res(true); v.onerror = () => res(false); v.src = "assets/showreel.mp4"; } catch (e) { res(false); } });
  const REEL_FRAMES = ["Every brief arrives messy.", ...SF.cases.map(c => c.title), "It leaves simple."];
  const REEL_PAL = [["#0b0b0a", "#c6f31e", "#2a2a26", "#f3f2ea"], ...SF.cases.map(c => c.pal), ["#c6f31e", "#0b0b0a", "#a8d312", "#f3f2ea"]];
  function makeReel(host, controls) {
    host.innerHTML = `<video playsinline preload="${controls ? "none" : "metadata"}" ${controls ? "controls" : "muted loop"} hidden></video><div class="reel-fallback"><div class="reel-art"></div><p class="reel-word"></p><p class="reel-note">Placeholder reel. Add <b>assets/showreel.mp4</b> and it plays here instead.</p><div class="reel-bar"><i></i></div></div>`;
    const video = $("video", host), fb = $(".reel-fallback", host), artEl = $(".reel-art", host), word = $(".reel-word", host), bar = $(".reel-bar i", host);
    let timer = 0, idx = 0, live = false, wanted = false;
    video.muted = !controls; video.poster = "assets/showreel-poster.jpg";
    function show(i) {
      artEl.innerHTML = art("reel" + i, REEL_PAL[i % REEL_PAL.length], false);
      word.textContent = REEL_FRAMES[i % REEL_FRAMES.length]; word.classList.remove("in"); void word.offsetWidth; word.classList.add("in");
      bar.style.transition = "none"; bar.style.width = "0"; void bar.offsetWidth; bar.style.transition = "width 2400ms linear"; bar.style.width = "100%";
    }
    const startPh = () => { clearInterval(timer); idx = 0; show(0); timer = setInterval(() => show(++idx), 2400); };
    reelProbe.then(ok => { if (!ok) return; live = true; video.src = "assets/showreel.mp4"; video.hidden = false; fb.hidden = true; clearInterval(timer); if (wanted) video.play().catch(() => {}); });
    return { play() { wanted = true; if (live) video.play().catch(() => {}); else if (!timer) startPh(); }, pause() { wanted = false; clearInterval(timer); timer = 0; video.pause(); } };
  }

  /* pinned chip + modal */
  document.body.insertAdjacentHTML("beforeend", `
    <button class="reel-chip ${page === "home" && !reduce ? "pre" : ""}" id="reelChip" aria-haspopup="dialog" aria-label="Play showreel">
      <span class="reel-thumb" aria-hidden="true">${art("reelthumb", ["#151513", "#c6f31e", "#2a2a26", "#f3f2ea"], false)}<video class="reel-thumb-video" muted loop playsinline preload="none" poster="assets/showreel-poster.jpg" hidden></video></span>
      <span class="reel-label"><span>Play showreel</span><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 1h5v5M13 1 7.5 6.5M6 3H2a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V8"/></svg></span>
    </button>
    <div class="reel-modal" id="reelModal" role="dialog" aria-modal="true" aria-label="Showreel" aria-hidden="true">
      <button class="reel-close" id="reelClose">Close</button>
      <div class="reel-stage" id="reelStage"></div>
    </div>`);
  const chip = $("#reelChip"), modal = $("#reelModal"), modalReel = makeReel($("#reelStage"), true);
  /* the corner chip plays the real showreel, muted and looping, on every page, all the way down */
  const chipVideo = $(".reel-thumb-video", chip);
  window.__sfChipVideo = chipVideo;
  reelProbe.then(ok => {
    if (!ok) return;
    chipVideo.muted = true; chipVideo.src = "assets/showreel-thumb.mp4";   /* the corner chip is small, so it plays a small copy of the reel */
    chipVideo.addEventListener("loadeddata", () => { chipVideo.hidden = false; chip.classList.add("has-video"); if (!reduce) chipVideo.play().catch(() => {}); }, { once: true });
    chipVideo.load();
  });
  document.addEventListener("visibilitychange", () => { if (reduce) return; if (document.hidden) chipVideo.pause(); else if (chip.classList.contains("has-video") && !document.body.classList.contains("lock")) chipVideo.play().catch(() => {}); });
  new MutationObserver(() => { if (reduce || !chip.classList.contains("has-video")) return; if (document.body.classList.contains("lock") || document.body.classList.contains("in-stat") || document.body.classList.contains("in-trip")) chipVideo.pause(); else chipVideo.play().catch(() => {}); }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  let lastFocus = null;
  function openReel() {
    lastFocus = document.activeElement;
    const r = chip.getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
    modal.style.transition = "none";
    modal.style.clipPath = `inset(${r.top}px ${vw - r.right}px ${vh - r.bottom}px ${r.left}px round 20px)`;
    modal.classList.add("open"); modal.setAttribute("aria-hidden", "false"); document.body.classList.add("lock");
    void modal.offsetWidth;
    modal.style.transition = reduce ? "none" : "clip-path 800ms cubic-bezier(.16,1,.3,1)";
    modal.style.clipPath = "inset(0 0 0 0 round 0px)";
    modalReel.play();
    setTimeout(() => $("#reelClose").focus(), 60);
  }
  function closeReel() {
    modalReel.pause();
    const r = chip.getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
    modal.style.clipPath = `inset(${r.top}px ${vw - r.right}px ${vh - r.bottom}px ${r.left}px round 20px)`;
    document.body.classList.remove("lock"); modal.setAttribute("aria-hidden", "true");
    setTimeout(() => modal.classList.remove("open"), reduce ? 0 : 700);
    if (lastFocus) lastFocus.focus();
  }
  chip.addEventListener("click", openReel);
  $("#reelClose").addEventListener("click", closeReel);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && modal.classList.contains("open")) closeReel(); });
  new MutationObserver(() => chip.classList.toggle("away", document.body.classList.contains("lock") && !modal.classList.contains("open"))).observe(document.body, { attributes: true, attributeFilter: ["class"] });

  /* home: the first screen IS the showreel. Scroll shrinks it into the chip and reveals the hero. */
  if (page === "home" && !reduce && $("#intro")) {
    const intro = $("#intro"), sticky = $(".intro-sticky"), reel = document.createElement("div");
    reel.className = "reel-hero"; reel.setAttribute("aria-label", "Showreel");
    reel.innerHTML = `<div class="reel-host"></div><div class="reel-ui"><span class="reel-scroll"><span>Scroll</span>${icon("down", 20)}</span></div>`;
    sticky.append(reel);
    const heroReel = makeReel($(".reel-host", reel), false), ui = $(".reel-ui", reel), cs = getComputedStyle(chip);
    let playing = false, raf = 0;
    function update() {
      raf = 0;
      const vw = innerWidth, vh = innerHeight, dist = Math.max(1, 0.95 * vh);
      const p = clamp(scrollY / dist), q = clamp(p / 0.9), e = q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2;
      const w = chip.offsetWidth, h = chip.offsetHeight, r = parseFloat(cs.right) || 20, b = parseFloat(cs.bottom) || 20;
      reel.style.left = e * (vw - r - w) + "px"; reel.style.top = e * (vh - b - h) + "px";
      reel.style.width = vw + e * (w - vw) + "px"; reel.style.height = vh + e * (h - vh) + "px";
      reel.style.borderRadius = e * 20 + "px";
      const uiO = 1 - clamp(q / 0.3); ui.style.opacity = uiO; reel.style.setProperty("--ui", uiO);
      const done = q >= 0.99;
      reel.classList.toggle("done", done); chip.classList.toggle("pre", !done);
      reel.style.pointerEvents = q > 0.2 ? "none" : "auto";
      if (done && playing) { const hv = $(".reel-host video", reel); if (hv && !isNaN(hv.currentTime) && chipVideo.readyState > 0) { try { chipVideo.currentTime = hv.currentTime; } catch (e) {} } heroReel.pause(); playing = false; } else if (!done && !playing && !document.body.classList.contains("lock")) { heroReel.play(); playing = true; }
      if (p > 0.22 && window.SF_SCRUB === false && !window.__sfRevealed) { window.__sfRevealed = true; document.dispatchEvent(new Event("sf:reveal")); }
    }
    const req = () => { if (!raf) raf = requestAnimationFrame(update); };
    addEventListener("scroll", req, { passive: true }); addEventListener("resize", req);
    heroReel.play(); playing = true; update();
  }

  window.SFui = { art, I, observeAll };
})();
