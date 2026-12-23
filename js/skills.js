/* Crafts: the skills catalogue (23 Dec).
   Content is the Skills catalog v7 page, word for word: eight design areas, each with what we do, our skills, what you get and working with AI, and its process tags.
   Search and the ready briefs come from the content prototype (index v2): type a brief, or pick one, and the skills it takes light up. It is plain keyword matching, not AI.
   The areas and briefs are edited at /admin (js/content.js: skills.areas, skills.briefs). KEYWORDS below is the prototype's list, with skill names matched to the v7 names. */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const K = (window.SF_CONTENT && window.SF_CONTENT.skills) || {};
  const AREAS = K.areas || [], BRIEFS = K.briefs || [], CRAFTS = K.crafts || [];
  const STAGES = ["Discover & define", "Design & prototype", "Test & launch", "Across every stage"];
  const TONE = { "Discover & define": "cyan", "Design & prototype": "lime", "Test & launch": "ink", "Across every stage": "paper" };
  const KEYWORDS = [
    { w: ["website", "web site", "landing page", "microsite", "web", "portal"], s: ["User experience design", "Information architecture", "Visual design", "Brand identity", "Copywriting", "Content writing", "UX writing", "Accessibility testing", "Design systems", "Prototyping"] },
    { w: ["app", "mobile", "prototype", "feature", "onboarding", "checkout", "flow", "screen", "interface", "journey", "ui", "ux", "product"], s: ["User experience design", "Interaction design", "Prototyping", "Design systems", "Visual design", "Usability testing"] },
    { w: ["rapid", "quick", "fast", "sprint", "mvp", "poc", "proof of concept", "pilot", "spike"], s: ["Prototyping", "Usability testing", "Interaction design"] },
    { w: ["service", "blueprint", "frontline", "front line", "back office", "operating model", "employee", "touchpoint", "touchpoints", "omnichannel"], s: ["Journey mapping", "Stakeholder workshops", "Product strategy", "User research"] },
    { w: ["pitch", "deck", "proposal", "pursuit", "win", "rfp", "presentation", "sales"], s: ["Competitive research", "Product strategy", "Storytelling", "Copywriting", "Visual design", "Graphic design", "Brand identity", "Storyboarding"] },
    { w: ["workshop", "co-create", "cocreate", "facilitat", "session", "align", "stakeholder", "kickoff", "kick-off"], s: ["Stakeholder workshops", "Journey mapping", "Customer personas", "User research", "Communication and collaboration"] },
    { w: ["video", "film", "animation", "animate", "motion", "storyboard", "immersive", "demo", "ar", "vr"], s: ["Film and video", "Animation", "Storyboarding", "Storytelling", "Motion design", "Immersive experiences"] },
    { w: ["test", "usability", "research", "interview", "survey", "feedback", "analytics", "insight", "customer", "user"], s: ["User research", "Customer interviews", "Survey design", "Usability testing", "Heuristic evaluation", "Behavioral analytics"] },
    { w: ["brand", "logo", "identity", "guidelines", "visual", "graphic", "poster", "campaign"], s: ["Brand identity", "Visual design", "Graphic design", "Motion design"] },
    { w: ["accessib", "a11y", "inclusive", "wcag", "screen reader"], s: ["Accessibility testing", "Usability testing", "Heuristic evaluation"] },
    { w: ["copy", "content", "writing", "headline", "tone", "words", "message", "narrative", "story"], s: ["Copywriting", "Content writing", "UX writing", "Storytelling"] },
    { w: ["strategy", "roadmap", "vision", "direction", "persona", "competitor", "market", "opportunity"], s: ["Competitive research", "Journey mapping", "Customer personas", "Product strategy", "Creative vision", "Creative direction"] },
    { w: ["ai", "automation", "agent", "copilot", "chatbot", "llm", "genai", "generative"], s: ["Interaction design", "Prototyping", "Thought leadership"] },
    { w: ["programme", "program", "plan", "delivery", "timeline", "scale", "transformation"], s: ["Project management", "Product thinking", "Communication and collaboration", "Product strategy"] },
    { w: ["design system", "components", "library", "tokens"], s: ["Design systems", "Visual design", "Interaction design"] }
  ];
  const SPARK = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M10 2Q11 12 20 13Q11 14 10 24Q9 14 0 13Q9 12 10 2M19 0Q19.5 4.5 24 5Q19.5 5.5 19 10Q18.5 5.5 14 5Q18.5 4.5 19 0"/></svg>';

  /* ---------- build ---------- */
  $("#skLede").textContent = [K.intro, K.introTail].filter(Boolean).join(" ");
  if ($("#skSub") && K.sub) $("#skSub").innerHTML = '<span>&amp;</span> ' + esc(K.sub);
  const grid = $("#skAreas");
  grid.innerHTML = AREAS.map((a, i) => `<article class="sa ${TONE[a.main] || "ink"}" id="${esc(a.id)}" data-i="${i}" aria-labelledby="sa-${esc(a.id)}">
    <div class="sa-top"><div class="sa-tags">${a.stages.map(t => `<span class="sa-tag">${esc(t)}</span>`).join("")}</div><h2 id="sa-${esc(a.id)}">${esc(a.name)}</h2></div>
    <div class="sa-b"><h3>What we do</h3><p>${esc(a.what)}</p></div>
    <div class="sa-b sa-skills"><h3>Our skills</h3><ul role="list">${a.skills.map(s => `<li data-skill="${esc(s)}"><button type="button" class="sa-sk" aria-pressed="false">${esc(s)}</button></li>`).join("")}</ul></div>
    <div class="sa-b"><h3>What you get</h3><p>${esc(a.get)}</p></div>
    <div class="sa-b sa-ai"><h3>${SPARK}Working with AI</h3><p>${esc(a.ai)}</p></div>
  </article>`).join("");
  $("#skBriefs").innerHTML = BRIEFS.map(b => `<button type="button" class="sk-brief" aria-pressed="false" data-id="${esc(b.id)}">${esc(b.label)}</button>`).join("");
  const count = st => AREAS.filter(a => st === "All" || a.stages.includes(st)).length;
  $("#skFilter").innerHTML = ["All"].concat(STAGES).map((st, i) => `<button type="button" class="sk-chip${i ? " " + TONE[st] : ""}" aria-pressed="${!i}" data-stage="${esc(st)}">${esc(st)}<i>${count(st)}</i></button>`).join("");

  /* ---------- state: one search or one brief or one skill, plus a process filter ---------- */
  const input = $("#skQ"), status = $("#skStatus"), story = $("#skStory"), clear = $("#skClear");
  let stage = "All", mode = null, val = "";
  const words = t => t.toLowerCase().replace(/[^a-z0-9\s\-]/g, " ").split(/\s+/).filter(Boolean);
  function match(text) {                       // the prototype's keyword match, plus a plain look through the page's own words
    const t = " " + words(text).join(" ") + " ", score = {}, toks = words(text).filter(w => w.length > 2), areaHit = new Set();
    KEYWORDS.forEach(r => { if (r.w.some(w => w.length <= 3 ? new RegExp("\\b" + w + "\\b").test(t) : t.includes(w))) r.s.forEach(x => { score[x] = (score[x] || 0) + 1; }); });
    AREAS.forEach((a, i) => {
      a.skills.forEach(s => { const l = s.toLowerCase(); if (toks.some(w => l.includes(w))) score[s] = (score[s] || 0) + 3; });
      const body = (a.name + " " + a.what + " " + a.get + " " + a.ai + " " + a.stages.join(" ")).toLowerCase();
      if (toks.some(w => body.includes(w))) areaHit.add(i);
    });
    return { skills: new Set(Object.keys(score)), areaHit };
  }
  function paint() {
    let hits = null, areaHit = new Set(), pick = null, brief = null;
    if (mode === "q") { const m = match(val); hits = m.skills; areaHit = m.areaHit; }
    if (mode === "brief") { brief = BRIEFS.find(b => b.id === val); hits = new Set(brief ? brief.skills : []); }
    if (mode === "skill") { pick = val; hits = new Set([val]); BRIEFS.filter(b => b.skills.includes(val)).forEach(b => b.skills.forEach(s => hits.add(s))); }
    let shown = 0, lit = 0;
    $$(".sa", grid).forEach((el, i) => {
      const a = AREAS[i]; let any = false;
      $$("li", el).forEach(li => {
        const k = li.dataset.skill, hit = !!hits && hits.has(k), pk = k === pick;
        li.classList.toggle("hit", hit && !pk); li.classList.toggle("pick", pk); li.classList.toggle("off", !!hits && !hit);
        $(".sa-sk", li).setAttribute("aria-pressed", String(pk)); if (hit) any = true;
      });
      const inStage = stage === "All" || a.stages.includes(stage);
      if (inStage) lit += $$("li.hit, li.pick", el).length;
      const show = inStage && (!hits || any || areaHit.has(i));
      el.hidden = !show; el.classList.toggle("lit", !!hits && any); if (show) shown++;
    });
    grid.dataset.n = shown; grid.classList.toggle("is-on", !!hits || stage !== "All");
    /* the grid closes as a rectangle whatever is showing: all eight keep the v7 layout (6 6 / 4 4 4 / 6 6 / 12); a filtered set goes in threes or pairs, the odd one out takes the full row */
    const vis = $$(".sa:not([hidden])", grid), full = vis.length === AREAS.length, per = vis.length % 3 === 0 ? 4 : 6, base = [6, 6, 4, 4, 4, 6, 6, 12];
    vis.forEach((el, i) => { const sp = full ? (base[+el.dataset.i] || 6) : (per === 6 && vis.length % 2 && i === vis.length - 1 ? 12 : per); el.style.gridColumn = "span " + sp; el.classList.toggle("wide", sp === 12); el.classList.toggle("c4", sp === 4); });
    $$(".sk-brief").forEach(b => { b.setAttribute("aria-pressed", String(mode === "brief" && b.dataset.id === val)); b.classList.toggle("in", mode === "skill" && BRIEFS.some(x => x.id === b.dataset.id && x.skills.includes(val))); });
    $$(".sk-chip").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.stage === stage)));
    clear.hidden = !mode && stage === "All";
    const areasWord = n => n + (n === 1 ? " design area" : " design areas"), inStage = stage === "All" ? "" : " in " + stage;
    story.innerHTML = ""; story.hidden = true;
    if (!mode) status.textContent = stage === "All" ? "" : areasWord(shown) + " for " + stage + ".";
    else if (mode === "q") status.textContent = shown ? lit + (lit === 1 ? " skill" : " skills") + " in " + areasWord(shown) + inStage + ". Matched on keywords in your words. It is a guide, not an estimate." : "No match yet. Try words like website, app, pitch, workshop, video, brand, research or accessibility.";
    else if (mode === "brief" && brief) {
      status.textContent = lit + (lit === 1 ? " skill" : " skills") + " in " + areasWord(shown) + inStage + ".";
      story.hidden = false;
      story.innerHTML = `<p class="sk-ask">${esc(brief.ask)}</p><div class="sk-rows"><div><span>How it goes</span><ol>${brief.beats.map(x => `<li>${esc(x)}</li>`).join("")}</ol></div><div><span>What comes out</span><p>${esc(brief.out.join(", "))}</p></div></div>`;
    } else if (mode === "skill") {
      const used = BRIEFS.filter(b => b.skills.includes(val)).map(b => b.label);
      status.textContent = val + ". Used in: " + (used.length ? used.join(", ") : "None of the briefs") + ".";
    }
  }
  const set = (m, v) => { if (m && mode === m && val === v && m !== "q") { mode = null; val = ""; } else { mode = m; val = v; } if (mode !== "q") input.value = ""; paint(); };
  let t; input.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => { const v = input.value.trim(); mode = v ? "q" : null; val = v; paint(); }, 120); });
  $("#skSearch").addEventListener("submit", e => { e.preventDefault(); const v = input.value.trim(); mode = v ? "q" : null; val = v; paint(); const first = grid.querySelector(".sa:not([hidden])"); if (first && grid.getBoundingClientRect().top > innerHeight * 0.7) grid.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); });
  $("#skBriefs").addEventListener("click", e => { const b = e.target.closest(".sk-brief"); if (b) { set("brief", b.dataset.id); if (window.sfSound && sfSound.pop) sfSound.pop(0); } });
  $("#skFilter").addEventListener("click", e => { const b = e.target.closest(".sk-chip"); if (b) { stage = b.dataset.stage; paint(); } });
  grid.addEventListener("click", e => { const b = e.target.closest(".sa-sk"); if (b) set("skill", b.parentNode.dataset.skill); });
  clear.addEventListener("click", () => { mode = null; val = ""; stage = "All"; input.value = ""; paint(); input.focus(); });
  addEventListener("keydown", e => { if (e.key === "/" && document.activeElement !== input && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); input.focus(); } if (e.key === "Escape" && document.activeElement === input) { input.value = ""; mode = null; val = ""; paint(); } });
  paint();

  /* ---------- who is in the room: unchanged ---------- */
  const n2 = i => String(i).padStart(2, "0"), box = $("#skCrafts");
  if (box) {
    box.innerHTML = CRAFTS.map((c, i) => `<button type="button" class="sk-card" aria-pressed="false" data-reveal style="--d:${i % 5}"><span class="sk-in"><span class="sk-f"><i>${n2(i + 1)}</i><b>${esc(c[0])}</b></span><span class="sk-b"><em>${esc(c[1])}</em>${c[2].map(x => `<span>${esc(x)}</span>`).join("")}</span></span></button>`).join("");
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.08 });
    $$("#skCrafts [data-reveal]").forEach(e => io.observe(e));
    box.addEventListener("click", e => { const b = e.target.closest(".sk-card"); if (!b) return; b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true")); if (window.sfSound && sfSound.flip) sfSound.flip(); });
  }
})();
