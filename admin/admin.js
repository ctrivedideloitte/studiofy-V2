/* Studiofy content editor.
   Loads js/content.js (latest from GitHub through /api/content when it runs on Vercel), lets people edit it as forms,
   keeps their work in this browser while they go, shows it on the real site with Preview, and sends it to /api/publish. */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const clone = o => JSON.parse(JSON.stringify(o));
  const MARK = "window.SF_CONTENT = ";
  const parseContent = s => JSON.parse(s.slice(s.indexOf(MARK) + MARK.length).trim().replace(/;\s*$/, ""));
  const LS = { draft: "sf_draft", base: "sf_draft_base", name: "sf_editor_name" };

  let notSetUp = false;
  let pub = null, draft = null, online = false, current = "home", query = "";

  /* ---------------------------------------------------------------- what is where */
  const PAGES = [
    { id: "home", name: "Home", file: "index.html", text: ["home"], src: ["opener.js", "pillars.js", "wave1.js", "wave2.js", "wave4.js", "wave5.js", "services.js", "fold-figma.js", "folds.js", "film.js"],
      lead: "The opening, the statement, the numbers, capabilities, pillars, quotes and leadership.",
      blocks: [
        ["hero", "Opening word", "The word that types itself on the lime screen when the site first opens."],
        ["data.stats", "The studio, counted", "The big numbers on the home page."],
        ["data.statsNote", "Numbers note", "One line under the numbers, e.g. which year they are for."],
        ["data.moves", "The four moves", "Listen, Frame, Make, Prove: the steps along the bottom of the second fold."],
        ["data.capabilities", "Capabilities", "The tiles in the capabilities grid."],
        ["data.capSpecs", "Capability details", "What you get and how long, for each capability (same order as above)."],
        ["data.pillars", "Our pillars", "The six pillars. The service catalogue page has its own copy of these words, under its page text."],
        ["data.voices", "Quote cards", "Client and studio quotes."],
        ["data.leaders", "Studio leadership", "Names and roles of the leadership."]
      ] },
    { id: "about", name: "About", file: "about.html", text: ["about"], src: ["about.js"],
      lead: "The studio's story, from the numbers at a glance to where the work sits.",
      blocks: [
        ["data.glance", "At a glance", "The number tiles at the top of About."],
        ["about.story", "How we got here", "The timeline, one step per row."],
        ["about.words", "Today, we are described as…", "The word wall. Put a * in front of a word to highlight it."],
        ["about.traits", "What defines us", ""],
        ["about.hire", "We hire from", ""],
        ["about.explorer", "Where the work sits", "The industry explorer: its views, groups and counts."]
      ] },
    { id: "work", name: "Work & case studies", file: "work.html", text: ["work", "case"],
      lead: "Every case study: the card on Work and the full case page.",
      blocks: [["data.cases", "Case studies", "Each case study's words. New cases need their images added to assets/cases by the developer."]] },
    { id: "services", name: "Services", file: "services.html", text: ["services"],
      lead: "The six plays: numbers, where each play comes in, offerings, when to bring us in, and proof." },
    { id: "service", name: "Service catalogue", file: "service-catalogue.html", text: ["service"], src: ["catalogue.js", "catalogue-folds.js", "catalogue-projects.js"],
      lead: "The six pillars and the projects behind each one.",
      blocks: [["catalogueProjects", "Projects behind each pillar", "The project sheets that open from each pillar."]] },
    { id: "skills", name: "Crafts", file: "skills.html", text: ["skills"], src: ["skills.js"],
      lead: "The ask box and the eight design areas, laid out along the process.",
      blocks: [
        ["skills.sub", "Line under the title (after the &)", ""],
        ["skills.areas", "The eight design areas", "Process tags, what we do, our skills, what you get and working with AI. The first stage of the process the area sits in is its \"main\" one."],
        ["skills.ask", "The ask box", "Title, example, and the one-line replies. Each reply belongs to the kind of request named beside it."]
      ] },
    { id: "news", name: "News & events", file: "news.html", text: ["news", "article"],
      lead: "News posts, articles, events and recognition.",
      blocks: [
        ["data.posts", "Posts", "Each post has a card on News and its own page. Newest first."],
        ["data.recognition", "Recognition", "Talks, awards and events, by year."]
      ] },
    { id: "event", name: "Experience Summit", file: "event.html", text: ["event"],
      lead: "The Summit page and the Summit details used across the site.",
      blocks: [["data.summit", "Summit details", ""]] },
    { id: "team", name: "Designers", file: "index.html", src: ["teamwall.js"], special: "team",
      lead: "The names on the people wall on the home page." },
    { id: "studios", name: "Studios", file: "index.html",
      lead: "The seven studios: their lines, leads, rituals and numbers.",
      blocks: [["data.studios", "Studios", ""], ["data.disciplines", "Disciplines", "The list of disciplines used in filters and tags."]] },
    { id: "everywhere", name: "Menu, footer & labels", file: "index.html", src: ["app.js", "*"],
      lead: "Words that sit on many pages: the menu, the footer, buttons and small labels." }
  ];
  const TEXT_NAMES = { home: "Home page", about: "About page", work: "Work page", case: "Case study page", service: "Service catalogue page", services: "Services page", skills: "Crafts page", news: "News page", article: "Article page", event: "Summit page" };
  const SRC_NAMES = { "app.js": "Menu, footer and shared page parts", "opener.js": "Opening animation", "pillars.js": "Pillars", "wave1.js": "Four moves", "wave2.js": "Case cards and the small screens drawn in them", "wave4.js": "Home extras", "wave5.js": "Home extras", "services.js": "Capabilities grid", "teamwall.js": "People wall", "catalogue-projects.js": "Project sheets", "skills.js": "Crafts page", "about.js": "About page", "film.js": "Showreel", "fold-figma.js": "Image strip", "folds.js": "Home folds" };

  /* ---------------------------------------------------------------- labels and rules per field */
  const HIDE = new Set(["slug", "pal", "viz", "skin", "motif", "mapQ", "tone", "n", "id", "logos", "useCaseImages", "src", "g", "sect", "near", "version", "updated", "by"]);
  const LABELS = { title: "Title", line: "Summary line", name: "Name", role: "Role", studio: "Studio", industry: "Industry", client: "Client", caps: "Capabilities", weeks: "Weeks", team: "Team",
    brief: "The brief (what they asked for)", found: "What we found", made: "What we made", numbers: "The numbers", quote: "Quote", problem: "Problem (first line of the case)", solution: "Solution (second line)",
    ds: "Design system shown on the case", type: "Type", colors: "Colours", shape: "Shape", date: "Date", dek: "Short intro", author: "Author", read: "Read time", body: "Article text",
    project: "Project", who: "Who said it", city: "City", when: "Dates", state: "Which stage the Summit page shows", count: "Number of designers", words: "Three words", what: "What the studio leads",
    industries: "Industries", lead: "Studio lead", rituals: "Rituals", checkpoints: "Checkpoints", stats: "In numbers", where: "Area", drop: "Drop-in hours", ask: "Ask for",
    points: "Points", fields: "Details", k: "Label", v: "Value", tbc: "Not added yet (shows as a placeholder)", label: "Name of this view", source: "Source line", note: "Note", nodes: "Groups", total: "Total", noun: "Unit",
    cuts: "Views", word: "Word that types in", body_: "" };
  const STUDIO = { kind: "studio" };
  const SPEC = {
    "hero.word": { label: "Word that types in", limit: 18 },
    "data.stats.*": { tuple: ["Number", "What it counts"] },
    "data.glance.*": { tuple: ["Number", "What it counts"], hideIdx: [2] },
    "data.moves.*": { tuple: ["Move", "What it means"] },
    "data.capabilities.*": { tuple: ["Name", "One line"], hideIdx: [2, 3, 4], fixed: true },
    "data.capSpecs.*": { tuple: ["What you get", "How long"], fixed: true, title: (it, i) => ((draft.data.capabilities[i] || [])[0] || "Capability " + (i + 1)) },
    "data.pillars.*": { tuple: ["Pillar", "The business question", "What it does for the business"], fixed: true },
    "data.leaders.*.studio": STUDIO, "data.cases.*.studio": STUDIO, "data.posts.*.studio": STUDIO,
    "data.cases.*.made.*": { tuple: ["Heading", "Text"] },
    "data.cases.*.numbers.*": { tuple: ["Before", "After", "What it measures"] },
    "data.cases.*.quote": { tuple: ["Quote", "Who said it"] },
    "data.cases.*.ds": { closed: true },
    "data.cases.*.ds.type": { tuple: ["Typeface", "Why"] },
    "data.cases.*.ds.colors.*": { tuple: ["Colour name", "Hex code"] },
    "data.posts.*.type": { kind: "select", options: ["News", "Event", "Article", "Recognition"] },
    "data.posts.*.body": { strings: true, help: "One paragraph per box. Start with “## ” for a heading, “> ” for a pull quote." },
    "data.recognition.*": { tuple: ["Year", "What", "Where"] },
    "data.summit.state": { kind: "select", options: ["before", "during", "after"] },
    "data.studios": { fixed: true },
    "data.studios.*.rituals.*": { tuple: ["Ritual", "Detail"] },
    "data.studios.*.checkpoints.*": { tuple: ["Year", "Title", "Detail"] },
    "data.studios.*.stats.*": { tuple: ["Number", "Label"] },
    "about.story.*": { tuple: ["Year (leave empty for none)", "Headline", "Text"] },
    "about.traits.*": { tuple: ["Trait", "Description"] },
    "about.explorer.cuts.*.nodes.*": { tuple: ["Name", "Count", "Smaller groups"] },
    "about.explorer.cuts.*.nodes.*.2.*": { tuple: ["Name", "Count"] },
    "about.explorer.cuts.*": { title: it => it.label },
    "skills.skills": { fixed: true }, "skills.at": { fixed: true },
    "skills.areas": { fixed: true }, "skills.ask.quips": { fixed: true }, "skills.ask.quips.*": { tuple: ["When they ask about", "Reply"] }, "skills.areas.*": { title: it => it.name, hideKeys: ["id", "main"] }, "skills.briefs.*": { title: it => it.label, hideKeys: ["id"] },
    "skills.areas.*.skills": { strings: true }, "skills.areas.*.stages": { strings: true }, "skills.briefs.*.skills": { strings: true }, "skills.briefs.*.beats": { strings: true }, "skills.briefs.*.out": { strings: true },
    "skills.at.*": { title: (it, i) => "Step " + (i + 1) },
    "skills.crafts.*": { tuple: ["Craft", "One line", "What they make"] },
    "skills.crafts.*.2": { strings: true },
    "catalogueProjects": { fixed: true, title: (it, i) => ((draft.data.pillars[i] || [])[0] || "Pillar " + (i + 1)) },
    "catalogueProjects.*.*": { title: it => it.title, hideKeys: ["title"], help: "The project's name is edited in “Headings and text” above; the tile and this sheet both follow it." },
    "catalogueProjects.*.*.points": { strings: true },
    "catalogueProjects.*.*.fields.*": { title: it => it.k }
  };
  const specOf = pat => SPEC[pat] || {};
  const human = k => LABELS[k] || String(k).replace(/([A-Z])/g, " $1").replace(/^./, c => c.toUpperCase());
  const skillName = id => { const s = (draft.skills.skills || []).find(x => x.id === id); return s ? s.name : id; };

  /* ---------------------------------------------------------------- paths */
  const getAt = (o, p) => p.reduce((a, k) => (a == null ? undefined : a[k]), o);
  const setAt = (o, p, v) => { const last = p[p.length - 1]; getAt(o, p.slice(0, -1))[last] = v; };
  const pathOf = s => s.split(".").map(k => (/^\d+$/.test(k) ? +k : k));

  /* ---------------------------------------------------------------- change tracking */
  let saveT = 0;
  function changed() {
    clearTimeout(saveT);
    saveT = setTimeout(() => { try { localStorage.setItem(LS.draft, JSON.stringify(draft)); localStorage.setItem(LS.base, String(pub.version)); } catch (e) {} }, 250);
    refreshCount();
  }
  function diffs(a, b, p = [], out = []) {
    if (Array.isArray(a) || Array.isArray(b)) {
      if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) { out.push({ path: p, whole: true }); return out; }
      a.forEach((x, i) => diffs(x, b[i], p.concat(i), out)); return out;
    }
    if (a && typeof a === "object" && b && typeof b === "object") { new Set([...Object.keys(a), ...Object.keys(b)]).forEach(k => { if (!HIDE.has(k) || k === "slug") diffs(a[k], b[k], p.concat(k), out); }); return out; }
    if (a !== b) out.push({ path: p });
    return out;
  }
  const pageOfPath = p => {
    if (p[0] === "text") { if (p[1] === "pages") return PAGES.find(g => (g.text || []).includes(p[2])) || PAGES[0]; const e = getAt(draft, p.slice(0, 3)); return srcPage(e && e.src); }
    if (p[0] === "team") return PAGES.find(g => g.id === "team");
    const s = p.join(".");
    return PAGES.find(g => (g.blocks || []).some(b => s === b[0] || s.startsWith(b[0] + "."))) || PAGES[PAGES.length - 1];
  };
  const srcPage = src => PAGES.find(g => (g.src || []).includes(src)) || PAGES.find(g => g.id === "everywhere");
  function crumb(p) {
    if (p[0] === "text") { const e = getAt(draft, p.slice(0, p[1] === "pages" ? 4 : 3)) || getAt(pub, p.slice(0, p[1] === "pages" ? 4 : 3)); return (p[1] === "pages" ? TEXT_NAMES[p[2]] : "Shared") + " › “" + short((e && e.t) || "") + "”"; }
    if (p[0] === "team") { const t = p[1] != null && draft.team[p[1]]; return "Designers › " + (t ? (t.name || "row " + (p[1] + 1)) : "the list"); }
    const pg = pageOfPath(p), parts = [pg.name]; let o = draft, pat = "";
    p.forEach((k, i) => {
      const sp = specOf(pat);
      if (typeof k === "number") { const it = o && o[k]; const t = sp.tuple ? sp.tuple[k] : itemTitle(it, k, pat); parts.push(t); pat += sp.tuple ? "." + k : ".*"; }
      else { const b = (pg.blocks || []).find(x => x[0] === p.slice(0, i + 1).join(".")); if (!(i === 0 && k === "data")) parts.push(b ? b[1] : human(k)); pat += (pat ? "." : "") + k; }
      o = o == null ? o : o[k];
    });
    return parts.filter(Boolean).join(" › ");
  }
  const short = s => (s.length > 44 ? s.slice(0, 42) + "…" : s);
  function itemTitle(it, i, pat) {
    const sp = specOf(pat + ".*"); if (sp.title) { const t = sp.title(it, i); if (t) return short(String(t)); }
    const first = v => { if (typeof v === "string" && v.trim()) return v; if (Array.isArray(v)) { for (const x of v) { const r = first(x); if (r) return r; } } else if (v && typeof v === "object") { for (const k of ["title", "name", "label", "project"]) if (typeof v[k] === "string" && v[k]) return v[k]; } return ""; };
    return short(first(it) || "Item " + (i + 1));
  }
  function refreshCount() {
    const d = diffs(draft, pub).filter(x => !(x.path[0] === "version" || x.path[0] === "updated" || x.path[0] === "by"));
    const n = d.length, c = $("#count");
    c.textContent = n ? n + (n === 1 ? " change" : " changes") + " not published" : "No changes";
    c.classList.toggle("on", !!n);
    $("#publishBtn").disabled = !n || !online;
    $("#publishBtn").title = online ? "" : "Publishing works on the live website (Vercel), not on a local copy.";
    const dirty = new Set(d.map(x => pageOfPath(x.path).id));
    document.querySelectorAll(".side a").forEach(a => { let dot = a.querySelector(".dot"); if (dirty.has(a.dataset.id)) { if (!dot) a.append(el("i", "dot")); } else if (dot) dot.remove(); });
    return d;
  }

  /* ---------------------------------------------------------------- fields */
  function autosize(t) { t.style.height = "auto"; t.style.height = t.scrollHeight + 2 + "px"; }
  function field(o) {   // o: { path, label, ctx, kind, options, limit, number, multiline, onSet }
    const wrap = el("label", "f"), lab = el("span", "lab");
    if (o.label) lab.append(el("b", null, o.label));
    if (o.ctx) lab.append(el("span", "ctx", o.ctx));
    const orig = getAt(pub, o.path), cur = getAt(draft, o.path);
    let input;
    if (o.kind === "studio" || o.kind === "select") {
      input = el("select");
      const opts = o.kind === "studio" ? (draft.data.studios || []).map(s => [s.slug, s.name]) : o.options.map(x => [x, x]);
      if (cur != null && !opts.some(x => x[0] === cur)) opts.unshift([cur, cur]);
      opts.forEach(([v, t]) => { const op = el("option", null, t); op.value = v; input.append(op); });
      input.value = cur == null ? "" : cur;
    } else if (typeof cur === "number" || o.number) {
      input = el("input"); input.type = "number"; input.value = cur == null ? "" : cur;
    } else {
      input = el("textarea"); input.rows = 1; input.value = cur == null ? "" : cur; input.spellcheck = true;
    }
    const undo = el("button", "undo", "Undo"); undo.type = "button";
    const lim = o.limit ? el("span", "lim") : null;
    lab.append(undo); if (lim) lab.append(lim);
    wrap.append(lab, input);
    const paint = () => {
      const v = getAt(draft, o.path), ch = orig !== undefined && v !== orig;
      wrap.classList.toggle("ch", ch || orig === undefined && v !== "" && v != null);
      undo.hidden = !ch;
      if (lim) { const n = String(v == null ? "" : v).length; lim.textContent = n + " / " + o.limit; const over = n > o.limit; lim.classList.toggle("over", over); wrap.classList.toggle("over", over); lim.hidden = n < o.limit * 0.6 && !over; }
    };
    const read = () => (input.type === "number" ? (input.value === "" ? 0 : +input.value) : input.value);
    input.addEventListener("input", () => { const prev = getAt(draft, o.path); setAt(draft, o.path, read()); if (o.path[0] !== "text") linkText(prev, read()); if (input.tagName === "TEXTAREA") autosize(input); paint(); if (o.onSet) o.onSet(); changed(); });
    undo.addEventListener("click", e => { e.preventDefault(); setAt(draft, o.path, orig); input.value = orig == null ? "" : orig; if (input.tagName === "TEXTAREA") autosize(input); paint(); if (o.onSet) o.onSet(); changed(); });
    paint();
    if (input.tagName === "TEXTAREA") requestAnimationFrame(() => autosize(input));
    return wrap;
  }
  /* change once, change everywhere: when a name or line from the content (a pillar, a case title…) is also written into a page,
     the page's copy follows the edit, as long as nobody changed that copy separately */
  let linkNote = 0;
  function linkText(prev, next) {
    if (typeof prev !== "string" || prev.length < 12 || prev === next) return;
    let n = 0;
    const lists = [draft.text.shared].concat(Object.values(draft.text.pages));
    lists.forEach(l => l.forEach(e => { if (e.v === prev) { e.v = next; n++; } }));
    if (n && Date.now() - linkNote > 8000) { linkNote = Date.now(); toast("Also changed the same words in " + n + (n === 1 ? " other place" : " other places") + " on the site."); }
  }
  const limitFor = s => (typeof s === "string" && s.length > 12 ? Math.max(Math.ceil(s.length * 1.5), s.length + 20) : 0);

  /* ---------------------------------------------------------------- generic renderer for structured content */
  function render(host, path, pat, label) {
    const v = getAt(draft, path), sp = specOf(pat);
    if (v === undefined || v === null) return;
    if (typeof v === "boolean") { if (pat.endsWith(".tbc")) host.append(checkbox(path, label)); return; }
    if (typeof v !== "object") {
      const o = getAt(pub, path);
      host.append(field({ path, label: sp.label || label, kind: sp.kind, options: sp.options, limit: sp.limit || limitFor(o) }));
      return;
    }
    if (Array.isArray(v)) {
      if (sp.tuple) return tuple(host, path, pat, sp);
      const strs = sp.strings || (v.length && v.every(x => typeof x === "string"));
      if (strs) return stringList(host, path, label, sp);
      return itemList(host, path, pat, label, sp);
    }
    const box = sp.closed ? el("details", "item") : el("div", "sub");
    if (sp.closed) { const s = el("summary"); s.append(el("span", "t", label)); box.append(s); }
    else if (label) box.append(el("div", "lab", label));
    const inner = sp.closed ? el("div", "ib") : box;
    if (sp.closed) box.append(inner);
    if (sp.help) inner.append(el("p", "note", sp.help));
    Object.keys(v).forEach(k => {
      if (HIDE.has(k) || (sp.hideKeys || []).includes(k)) return;
      const lab = pat.startsWith("skills.at.") ? skillName(k) : human(k);
      render(inner, path.concat(k), pat + "." + k, lab);
    });
    host.append(box);
  }
  function checkbox(path, label) {
    const w = el("label", "f"); const row = el("span", "lab"); const c = el("input"); c.type = "checkbox"; c.checked = !!getAt(draft, path); c.style.width = "auto";
    c.addEventListener("change", () => { setAt(draft, path, c.checked); changed(); });
    row.append(c, el("b", null, " " + label)); w.append(row); return w;
  }
  function tuple(host, path, pat, sp) {
    const v = getAt(draft, path), g = el("div", "tuple");
    v.forEach((x, i) => {
      if ((sp.hideIdx || []).includes(i)) return;
      const lab = (sp.tuple || [])[i] || "Part " + (i + 1);
      if (x !== null && typeof x === "object") { const full = el("div"); full.style.gridColumn = "1/-1"; render(full, path.concat(i), pat + "." + i, lab); g.append(full); }
      else render(g, path.concat(i), pat + "." + i, lab);
    });
    // a tuple may be missing its last part (e.g. a group with no smaller groups): offer to add it
    if (pat.endsWith(".nodes.*") && v.length === 2) {
      const b = el("button", "btn sm", "+ Add smaller groups"); b.type = "button";
      b.addEventListener("click", () => { v.push([["", 0]]); rerender(); changed(); }); g.append(b);
    }
    host.append(g);
  }
  function stringList(host, path, label, sp) {
    const box = el("div", "sub strs"); if (label) box.append(el("div", "lab", label));
    if (sp.help) box.append(el("div", "lab", sp.help));
    const draw = () => {
      box.querySelectorAll(".srow,.list-add").forEach(n => n.remove());
      const v = getAt(draft, path);
      v.forEach((s, i) => {
        const row = el("div", "srow");
        row.append(field({ path: path.concat(i), limit: limitFor(getAt(pub, path.concat(i))) }));
        const x = el("button", "x", "×"); x.type = "button"; x.title = "Remove"; x.addEventListener("click", () => { v.splice(i, 1); draw(); changed(); });
        row.append(x); box.append(row);
      });
      const add = el("button", "btn sm list-add", "+ Add"); add.type = "button";
      add.addEventListener("click", () => { v.push(""); draw(); changed(); const t = box.querySelectorAll("textarea"); t[t.length - 1].focus(); });
      box.append(add);
    };
    draw(); host.append(box);
  }
  function blankLike(x, keepHidden = true) {
    if (typeof x === "string") return "";
    if (typeof x === "number") return 0;
    if (typeof x === "boolean") return false;
    if (Array.isArray(x)) return x.length && x.every(y => typeof y !== "object") && x.length <= 4 ? x.map(blankLike) : [];
    if (x && typeof x === "object") { const o = {}; Object.keys(x).forEach(k => { o[k] = HIDE.has(k) && keepHidden ? clone(x[k]) : blankLike(x[k]); }); if ("slug" in o) o.slug = ""; return o; }
    return x;
  }
  function itemList(host, path, pat, label, sp) {
    const box = el("div", "sub"); if (label && path.length > 2) box.append(el("div", "lab", label));
    const v = getAt(draft, path);
    v.forEach((it, i) => {
      const d = el("details", "item"); const s = el("summary");
      s.append(el("span", "n", String(i + 1)), el("span", "t", itemTitle(it, i, pat)));
      if (diffs(it, getAt(pub, path.concat(i))).length) s.append(el("i", "dot"));
      d.append(s);
      const ib = el("div", "ib");
      let built = false;
      d.addEventListener("toggle", () => {
        if (!d.open || built) return; built = true;
        render(ib, path.concat(i), pat + ".*", "");
        if (!sp.fixed) {
          const tl = el("div", "tools");
          const mk = (t, fn, cls) => { const b = el("button", "btn " + (cls || ""), t); b.type = "button"; b.addEventListener("click", fn); tl.append(b); };
          if (i > 0) mk("Move up", () => { [v[i - 1], v[i]] = [v[i], v[i - 1]]; rerender(); changed(); });
          if (i < v.length - 1) mk("Move down", () => { [v[i + 1], v[i]] = [v[i], v[i + 1]]; rerender(); changed(); });
          mk("Duplicate", () => { const c = clone(it); if ("slug" in c) c.slug = ""; v.splice(i + 1, 0, c); rerender(); changed(); });
          mk("Delete", () => { ask("Delete this item?", "“" + itemTitle(it, i, pat) + "” will be removed when you publish.", [["Delete", true, "primary"], ["Cancel", false]]).then(ok => { if (ok) { v.splice(i, 1); rerender(); changed(); } }); }, "del");
          ib.append(tl);
        }
      });
      d.append(ib); box.append(d);
    });
    if (!sp.fixed) {
      const add = el("button", "btn sm list-add", "+ Add new"); add.type = "button";
      add.addEventListener("click", () => { const sp2 = specOf(pat + ".*"); v.push(v.length ? blankLike(v[v.length - 1]) : sp2.tuple ? sp2.tuple.map(() => "") : ""); rerender(); changed(); toast("Added at the end of the list. Open it to fill it in."); });
      box.append(add);
    }
    host.append(box);
  }

  /* ---------------------------------------------------------------- page text (phrases) */
  function phraseBlock(host, list, listPath, title, help, filter) {
    const items = list.map((e, i) => [e, i]).filter(([e]) => !e.gone && (!filter || filter(e)));
    if (!items.length) return;
    const card = el("details", "card"); card.open = true;
    const s = el("summary"); s.append(el("h3", null, title)); if (help) s.append(el("span", "help", help)); card.append(s);
    const bd = el("div", "bd");
    const origOf = new Map((getAt(pub, listPath) || []).map(e => [e.t, e.v]));
    let grp = null, lastG = null, lastSect = null;
    items.forEach(([e, i]) => {
      if (e.sect !== undefined && e.sect !== lastSect && e.sect) { bd.append(el("div", "sect", prettySect(e.sect))); lastSect = e.sect; }
      if (e.g == null || e.g !== lastG) { grp = el("div", "grp"); bd.append(grp); lastG = e.g; }
      const p = listPath.concat(i, "v");
      const f = field({ path: p, limit: limitFor(e.t), ctx: e.v !== e.t ? "was: " + short(e.t) : "" });
      grp.append(f);
    });
    card.append(bd); host.append(card);
  }
  const prettySect = s => s.replace(/[-_]/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, c => c.toUpperCase());

  /* ---------------------------------------------------------------- team */
  function teamPage(host) {
    const card = el("div", "card"); const hd = el("div", "hd"); hd.style.cursor = "default";
    hd.append(el("h3", null, "Designers on the people wall"), el("span", "help", (draft.team || []).length + " people"));
    card.append(hd);
    const bd = el("div", "bd");
    bd.append(el("p", "note", "The wall shows 72 portraits at a time. With more people in the list, each visit shows a different 72. Photo: the file name of a photo in assets/team/ (ask the developer to add the photos), or leave it empty to keep the stand-in portrait."));
    const tools = el("div", "row"); tools.style.flexWrap = "wrap";
    const add = el("button", "btn sm", "+ Add a person"), paste = el("button", "btn sm", "Paste a list…");
    add.type = paste.type = "button"; tools.append(add, paste); bd.append(tools);
    const t = el("table", "team"); t.innerHTML = "<thead><tr><th></th><th>Name</th><th>Studio</th><th>Photo file (optional)</th><th></th></tr></thead>";
    const tb = el("tbody"); t.append(tb); bd.append(t);
    const draw = () => {
      tb.textContent = ""; hd.querySelector(".help").textContent = draft.team.length + " people";
      draft.team.forEach((p, i) => {
        const tr = el("tr"); const pp = (pub.team || [])[i];
        if (!pp || pp.name !== p.name || pp.studio !== p.studio || pp.photo !== p.photo) tr.className = "ch";
        const td = c => { const d = el("td"); d.append(c); tr.append(d); return d; };
        tr.append(el("td", "i", String(i + 1)));
        td(field({ path: ["team", i, "name"] })); td(field({ path: ["team", i, "studio"], kind: "studio" })); td(field({ path: ["team", i, "photo"] }));
        const x = el("button", null, "×"); x.type = "button"; x.title = "Remove " + p.name;
        x.addEventListener("click", () => { draft.team.splice(i, 1); draw(); changed(); });
        const xd = el("td", "x"); xd.append(x); tr.append(xd);
        tb.append(tr);
      });
    };
    add.addEventListener("click", () => { draft.team.push({ name: "", studio: (draft.data.studios[0] || {}).slug || "", photo: "" }); draw(); changed(); const r = tb.lastElementChild; r.scrollIntoView({ block: "center" }); r.querySelector("textarea").focus(); });
    paste.addEventListener("click", () => {
      const dlg = $("#pasteDlg"); $("#pasteTxt").value = ""; $("#pasteErr").textContent = ""; dlg.showModal();
      dlg.onclose = () => {
        if (dlg.returnValue !== "add" && dlg.returnValue !== "replace") return;
        const st = draft.data.studios, bad = [], rows = [];
        $("#pasteTxt").value.split(/\r?\n/).map(l => l.trim()).filter(Boolean).forEach(l => {
          const [name, studio = ""] = l.split(/\t|,|;/).map(x => x.trim());
          const s = st.find(x => x.slug === studio.toLowerCase() || x.name.toLowerCase() === studio.toLowerCase() || studio.toLowerCase().includes(x.name.toLowerCase()));
          if (!s) bad.push(name + (studio ? " (" + studio + ")" : ""));
          rows.push({ name, studio: s ? s.slug : (st[0] || {}).slug, photo: "" });
        });
        if (!rows.length) return;
        if (dlg.returnValue === "replace") draft.team = rows; else draft.team.push(...rows);
        draw(); changed();
        toast(rows.length + " people " + (dlg.returnValue === "replace" ? "in the list now" : "added"));
        if (bad.length) ask("Check the studio for these", "We couldn't match their studio, so they were put in " + st[0].name + ": " + bad.slice(0, 12).join(", ") + (bad.length > 12 ? "…" : ""), [["OK", true, "primary"]]);
      };
    });
    draw(); card.append(bd); host.append(card);
  }

  /* ---------------------------------------------------------------- pages */
  function buildSide() {
    const side = $("#side"); side.textContent = "";
    side.append(el("h4", null, "Pages"));
    PAGES.forEach((p, i) => {
      if (p.id === "team") side.append(el("h4", null, "Across the site"));
      const a = el("a"); a.href = "#" + p.id; a.dataset.id = p.id; a.append(el("span", null, p.name)); side.append(a);
    });
  }
  /* redraw the page after a list changed, keeping the same cards and items open */
  function rerender() {
    const y = scrollY, key = d => { const t = d.querySelector(":scope>summary"); return t ? t.textContent : ""; };
    const open = [...document.querySelectorAll("#main details[open]")].map(key);
    show(current, true);
    const want = new Set(open);
    const reopen = () => { let more = false; document.querySelectorAll("#main details:not([open])").forEach(d => { if (want.has(key(d))) { want.delete(key(d)); d.open = true; d.dispatchEvent(new Event("toggle")); more = true; } }); return more; };
    while (reopen()) {}
    scrollTo(0, y);
  }
  function show(id, keep) {
    current = PAGES.some(p => p.id === id) ? id : "home";
    document.querySelectorAll(".side a").forEach(a => { if (a.dataset.id === current) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    const main = $("#main"); main.textContent = "";
    if (query) return searchView(main);
    const pg = PAGES.find(p => p.id === current);
    main.append(el("h1", null, pg.name), el("p", "lead", pg.lead || ""));
    const open = el("a", "open", "Open this page on the site ↗"); open.href = "/" + pg.file; open.target = "_blank"; open.rel = "noopener"; main.append(open);
    if (pg.special === "team") teamPage(main);
    (pg.text || []).forEach(k => { const list = draft.text.pages[k] || []; phraseBlock(main, list, ["text", "pages", k], "Headings and text: " + (TEXT_NAMES[k] || k).toLowerCase(), "Everything written straight into the page, top to bottom."); });
    (pg.blocks || []).forEach(([p, title, help]) => {
      const card = el("details", "card"); card.open = pg.blocks.length <= 3 && p !== "data.studios";
      const s = el("summary"); s.append(el("h3", null, title)); if (help) s.append(el("span", "help", help)); card.append(s);
      const bd = el("div", "bd"); let built = false;
      const build = () => { if (built) return; built = true; render(bd, pathOf(p), p, ""); };
      card.addEventListener("toggle", () => { if (card.open) build(); });
      if (card.open) build();
      card.append(bd); main.append(card);
    });
    if (pg.src) {
      const known = new Set(PAGES.flatMap(p => (p.src || []).filter(s => s !== "*")));
      const bySrc = {};
      draft.text.shared.forEach((e, i) => { const mine = pg.src.includes(e.src) || (pg.src.includes("*") && !known.has(e.src)); if (mine) (bySrc[e.src] = bySrc[e.src] || 1); });
      Object.keys(bySrc).forEach(src => phraseBlock(main, draft.text.shared, ["text", "shared"], SRC_NAMES[src] || src, "Small words the page draws in.", e => e.src === src));
    }
    if (!keep) { main.focus({ preventScroll: true }); scrollTo(0, 0); }
  }

  /* ---------------------------------------------------------------- search */
  function allStrings() {
    const out = [];
    const walk = (v, p, pat) => {
      if (typeof v === "string") { out.push({ p, pat }); return; }
      if (Array.isArray(v)) { const sp = specOf(pat); v.forEach((x, i) => { if (!(sp.hideIdx || []).includes(i)) walk(x, p.concat(i), pat + (sp.tuple ? "." + i : ".*")); }); return; }
      if (v && typeof v === "object") Object.keys(v).forEach(k => { if (!HIDE.has(k)) walk(v[k], p.concat(k), pat ? pat + "." + k : k); });
    };
    ["hero", "data", "about", "skills", "catalogueProjects"].forEach(k => walk(draft[k], [k], k));
    draft.team.forEach((t, i) => out.push({ p: ["team", i, "name"] }));
    Object.keys(draft.text.pages).forEach(k => draft.text.pages[k].forEach((e, i) => { if (!e.gone) out.push({ p: ["text", "pages", k, i, "v"], t: e.t }); }));
    draft.text.shared.forEach((e, i) => { if (!e.gone) out.push({ p: ["text", "shared", i, "v"], t: e.t }); });
    return out;
  }
  function searchView(main) {
    const q = query.toLowerCase();
    const hits = allStrings().filter(h => { const v = getAt(draft, h.p); return String(v).toLowerCase().includes(q) || (h.t && h.t.toLowerCase().includes(q)); });
    main.append(el("h1", null, "“" + query + "”"), el("p", "lead", hits.length ? hits.length + " place" + (hits.length === 1 ? "" : "s") + " on the site. Edit right here." : "Nothing on the site has these words."));
    hits.slice(0, 120).forEach(h => {
      const sp = h.pat ? specOf(h.pat) : {};
      const kind = h.p[0] === "team" ? null : sp.kind;
      const f = field({ path: h.p, label: crumb(h.p.slice(0, h.p[0] === "text" ? -1 : undefined)), kind, options: sp.options, limit: limitFor(h.t || getAt(pub, h.p)) });
      main.append(f);
    });
    if (hits.length > 120) main.append(el("p", "empty", "Showing the first 120. Type a few more words to narrow it down."));
  }

  /* ---------------------------------------------------------------- dialogs */
  function toast(t) { const n = $("#toast"); n.textContent = t; n.classList.add("on"); clearTimeout(n._t); n._t = setTimeout(() => n.classList.remove("on"), 2600); }
  function ask(title, body, btns) {
    return new Promise(res => {
      const d = $("#msgDlg"); $("#msgT").textContent = title; const b = $("#msgB"); b.textContent = ""; if (typeof body === "string") b.textContent = body; else b.append(body);
      const a = $("#msgA"); a.textContent = "";
      btns.forEach(([t, v, cls]) => { const x = el("button", "btn " + (cls || "ghost"), t); x.value = String(btns.indexOf(btns.find(z => z[0] === t))); a.append(x); });
      d.onclose = () => { const i = +d.returnValue; res(btns[i] ? btns[i][1] : false); };
      d.showModal();
    });
  }

  /* ---------------------------------------------------------------- slugs for new cases and posts */
  const slugify = s => String(s).toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").slice(0, 60) || "item";
  function fixSlugs() {
    ["cases", "posts"].forEach(k => { const seen = new Set(); (draft.data[k] || []).forEach(x => { let s = x.slug || slugify(x.title); let n = 2, b = s; while (seen.has(s)) s = b + "-" + n++; x.slug = s; seen.add(s); }); });
  }

  /* ---------------------------------------------------------------- preview + publish */
  function preview() {
    fixSlugs();
    try { localStorage.setItem(LS.draft, JSON.stringify(draft)); localStorage.setItem(LS.base, String(pub.version)); } catch (e) {}
    const pg = PAGES.find(p => p.id === current) || PAGES[0];
    window.open("/" + pg.file + "?preview=1", "_blank", "noopener");
  }
  async function publish() {
    fixSlugs();
    const d = refreshCount(); if (!d.length) return;
    const list = $("#pubList"); list.textContent = "";
    d.slice(0, 40).forEach(x => { const li = el("li"); li.append(el("b", null, crumb(x.path))); list.append(li); });
    if (d.length > 40) list.append(el("li", null, "…and " + (d.length - 40) + " more"));
    $("#pubSummary").textContent = d.length + (d.length === 1 ? " change" : " changes") + " will go live. The website updates about a minute after you publish.";
    $("#pubName").value = localStorage.getItem(LS.name) || ""; $("#pubPass").value = sessionStorage.getItem("sf_pw") || ""; $("#pubErr").textContent = "";
    const dlg = $("#pubDlg"); dlg.showModal();
  }
  async function sendPublish(e) {
    e.preventDefault();
    const name = $("#pubName").value.trim(), pass = $("#pubPass").value, note = $("#pubNote").value.trim();
    if (!name || !pass) { $("#pubErr").textContent = "Your name and the password are both needed."; return; }
    localStorage.setItem(LS.name, name); sessionStorage.setItem("sf_pw", pass);
    const go = $("#pubGo"); go.disabled = true; go.textContent = "Publishing…"; $("#pubErr").textContent = "";
    try {
      const r = await fetch("/api/publish", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pass, name, note, baseVersion: pub.version, content: draft }) });
      const j = await r.json().catch(() => ({}));
      if (r.status === 401) { sessionStorage.removeItem("sf_pw"); $("#pubErr").textContent = "That password is not right."; return; }
      if (r.status === 409) { $("#pubDlg").close(); return conflict(j); }
      if (!r.ok) { $("#pubErr").textContent = j.message || "Something went wrong. Nothing was published. Try again in a minute."; return; }
      localStorage.setItem(LS.name, name); sessionStorage.setItem("sf_pw", pass);
      draft.version = j.version; draft.updated = j.updated; draft.by = name;
      pub = clone(draft); localStorage.removeItem(LS.draft); localStorage.setItem(LS.base, String(pub.version));
      $("#pubDlg").close(); $("#pubNote").value = "";
      footer(); refreshCount(); show(current, true);
      const b = el("div"); b.append(el("p", null, "Version " + j.version + " is on its way. The website shows it in about a minute."));
      const a = el("a", "open", "Open the website ↗"); a.href = "/index.html"; a.target = "_blank"; a.style.marginTop = "14px"; b.append(a);
      ask("Published", b, [["Done", true, "primary"]]);
    } catch (err) { $("#pubErr").textContent = "Couldn't reach the server. Check the internet and try again. Your changes are safe in this browser."; }
    finally { go.disabled = false; go.textContent = "Publish now"; }
  }
  async function conflict(j) {
    const ok = await ask("Someone published while you were editing", (j.message || "") + " We can put your changes on top of their version. Then check and publish again.", [["Put my changes on top", true, "primary"], ["Not now", false]]);
    if (!ok) return;
    const latest = await loadLatest(); if (!latest) return;
    const mine = diffs(draft, pub);
    mine.forEach(x => { try { const v = getAt(draft, x.path); const parent = getAt(latest, x.path.slice(0, -1)); if (parent != null) setAt(latest, x.path, clone(v === undefined ? null : v)); } catch (e) {} });
    pub = await loadLatest(); draft = latest; draft.version = pub.version; changed(); footer(); show(current);
    toast("Your changes are now on the latest version. Check them, then publish.");
  }

  /* ---------------------------------------------------------------- load */
  async function loadLatest() {
    try { const r = await fetch("/api/content", { cache: "no-store" }); if (r.ok) { online = true; return (await r.json()).content; } if (r.status === 503) notSetUp = true; } catch (e) {}
    try { const r = await fetch("/js/content.js?t=" + Date.now(), { cache: "no-store" }); if (r.ok) return parseContent(await r.text()); } catch (e) {}
    return null;
  }
  function footer() {
    const f = $("#foot"); if (!pub) return;
    const when = pub.updated ? new Date(pub.updated) : null;
    f.textContent = "Live: version " + pub.version + (pub.by ? " by " + pub.by : "") + (when ? ", " + when.toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "") + (online ? "" : notSetUp ? " · publishing not set up yet" : " · not connected to publishing (local copy)");
  }
  async function start() {
    buildSide();
    pub = await loadLatest();
    if (!pub) { $("#main").textContent = ""; $("#main").append(el("h1", null, "Couldn't load the content"), el("p", "lead", "Open this editor from the website (…/admin) with an internet connection.")); return; }
    ["team"].forEach(k => { if (!pub[k]) pub[k] = []; });
    draft = clone(pub);
    let saved = null; try { saved = JSON.parse(localStorage.getItem(LS.draft) || "null"); } catch (e) {}
    const savedBase = +localStorage.getItem(LS.base);
    if (saved && diffs(saved, pub).length) {
      if (savedBase === +pub.version) { draft = saved; toast("Your unpublished changes are back."); }
      else {
        const keep = await ask("You have older unpublished changes", "The website was published again since you made them. Put your changes on top of the latest version?", [["Yes, keep my changes", true, "primary"], ["No, start fresh", false]]);
        if (keep) { const base = clone(pub); diffs(saved, pub).forEach(x => { const v = getAt(saved, x.path); try { if (getAt(base, x.path.slice(0, -1)) != null) setAt(base, x.path, clone(v)); } catch (e) {} }); draft = base; }
        else localStorage.removeItem(LS.draft);
      }
    }
    footer();
    show(location.hash.slice(1) || "home");
    refreshCount();
    if (!online && notSetUp) $("#main").prepend(el("p", "note", "Publishing isn't switched on yet: the password and GitHub token still need to be added in Vercel (see cms/README.md). You can look around, edit and use Preview meanwhile."));
    else if (!online) $("#main").prepend(el("p", "note", "This is a local copy, so Publish is off. You can still look around and use Preview. To publish, open the editor on the live website (your-site.vercel.app/admin)."));
  }

  window.addEventListener("hashchange", () => { query = ""; $("#q").value = ""; show(location.hash.slice(1)); });
  let qT = 0;
  $("#q").addEventListener("input", e => { clearTimeout(qT); qT = setTimeout(() => { query = e.target.value.trim(); show(current); }, 180); });
  $("#previewBtn").addEventListener("click", preview);
  $("#publishBtn").addEventListener("click", publish);
  $("#pubForm").addEventListener("submit", e => { if (e.submitter && e.submitter.value === "cancel") return; sendPublish(e); });
  addEventListener("resize", () => document.querySelectorAll(".f textarea").forEach(autosize));
  start();
})();
