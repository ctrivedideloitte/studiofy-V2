/* Crafts: the skills catalogue, laid out as the process (23 Dec, second pass).
   Content is the Skills catalog v7 page, word for word: eight design areas, each with what we do, our skills, what you get and working with AI, and its process tags.
   The page follows those tags: three stages down the page, each area inside its main stage as a small flow (what we do, our skills, what you get), and the one area
   tagged "Across every stage" as a band under all three. The rail at the top fills as you scroll and lights every stage the area in view is tagged with.
   Search is an add-on: the content prototype's keyword match (KEYWORDS, skill names matched to v7), plus a plain look through the page's own words. Not AI.
   Areas are edited at /admin (js/content.js: skills.areas). */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const K = (window.SF_CONTENT && window.SF_CONTENT.skills) || {};
  const AREAS = K.areas || [], CRAFTS = K.crafts || [];
  const STAGES = ["Discover & define", "Design & prototype", "Test & launch"], ACROSS = "Across every stage";
  const TONE = { "Discover & define": "cyan", "Design & prototype": "lime", "Test & launch": "white", "Across every stage": "paper" };
  const n2 = i => String(i).padStart(2, "0"), reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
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
  const ARROW = '<svg class="sa-arrow" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg>';

  /* ---------- build ---------- */
  if ($("#skSub") && K.sub) $("#skSub").innerHTML = '<span>&amp;</span> ' + esc(K.sub);
  const area = (a, i) => `<article class="sa" id="${esc(a.id)}" data-i="${i}" aria-labelledby="sa-${esc(a.id)}">
    <header class="sa-top"><h3 id="sa-${esc(a.id)}">${esc(a.name)}</h3><div class="sa-tags">${a.stages.map(t => `<span class="sa-tag ${TONE[t] || ""}">${esc(t)}</span>`).join("")}</div></header>
    <div class="sa-flow">
      <div class="sa-step"><h4>What we do</h4><p>${esc(a.what)}</p></div>${ARROW}
      <div class="sa-step sa-skills"><h4>Our skills</h4><ul role="list">${a.skills.map(s => `<li data-skill="${esc(s)}">${esc(s)}</li>`).join("")}</ul></div>${ARROW}
      <div class="sa-step sa-get"><h4>What you get</h4><p>${esc(a.get)}</p></div>
    </div>
    <div class="sa-ai"><h4>${SPARK}Working with AI</h4><p>${esc(a.ai)}</p></div>
  </article>`;
  const proc = $("#skProc"), idx = AREAS.map((a, i) => i);
  proc.innerHTML = STAGES.map((st, s) => `<section class="sk-stage ${TONE[st]}" data-stage="${esc(st)}" id="stage-${s + 1}" aria-labelledby="st-${s + 1}">
      <div class="sk-side"><div class="sk-side-in"><b aria-hidden="true">${n2(s + 1)}</b><h2 id="st-${s + 1}">${esc(st)}</h2></div></div>
      <div class="sk-list">${idx.filter(i => AREAS[i].main === st).map(i => area(AREAS[i], i)).join("")}</div>
    </section>`).join("") +
    idx.filter(i => AREAS[i].main === ACROSS).map(i => `<section class="sk-stage sk-across paper" data-stage="${esc(ACROSS)}" id="stage-across"><div class="sk-across-bar" aria-hidden="true">${STAGES.map((st, s) => `<span class="${TONE[st]}">${n2(s + 1)}</span>`).join("<i></i>")}</div>${area(AREAS[i], i)}</section>`).join("");
  $("#skRailIn").innerHTML = `<span class="sk-fill" id="skFill"></span>` + STAGES.map((st, s) => `<a class="sk-stop ${TONE[st]}" href="#stage-${s + 1}" data-stage="${esc(st)}"><b>${n2(s + 1)}</b><span>${esc(st)}</span></a>`).join("") + `<a class="sk-stop sk-stop-x paper" href="#stage-across" data-stage="${esc(ACROSS)}"><span>${esc(ACROSS)}</span></a>`;

  /* ---------- the rail: fills with scroll, lights the stages of the area in view ---------- */
  const fill = $("#skFill"), stops = $$(".sk-stop"), cards = $$(".sa", proc);
  function rail() {
    const r = proc.getBoundingClientRect(), mid = innerHeight * 0.5;
    const p = Math.max(0, Math.min(1, (mid - r.top) / Math.max(1, r.height)));
    fill.style.transform = "scaleX(" + p.toFixed(4) + ")";
    let best = null, bd = 1e9;
    cards.forEach(c => { if (c.hidden) return; const b = c.getBoundingClientRect(); const d = b.top > mid ? b.top - mid : b.bottom < mid ? mid - b.bottom : 0; if (d < bd) { bd = d; best = c; } });
    const inside = r.top < mid && r.bottom > mid * 0.6, a = best && inside ? AREAS[+best.dataset.i] : null;
    stops.forEach(s => { const st = s.dataset.stage; s.classList.toggle("on", !!a && (a.stages.includes(st) || a.stages.includes(ACROSS))); s.classList.toggle("now", !!a && a.main === st); });
    cards.forEach(c => c.classList.toggle("is-now", c === best && inside));
  }
  let tick = 0; const onScroll = () => { if (!tick) tick = requestAnimationFrame(() => { tick = 0; rail(); }); };
  addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll);
  $("#skRailIn").addEventListener("click", e => { const a = e.target.closest(".sk-stop"); if (!a) return; e.preventDefault(); const t = $(a.getAttribute("href")); if (t) scrollTo({ top: t.getBoundingClientRect().top + scrollY - 130, behavior: reduce ? "auto" : "smooth" }); });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12 });
  cards.forEach(c => io.observe(c)); $$(".sk-side-in", proc).forEach(c => io.observe(c));

  /* ---------- search (add-on) ---------- */
  const input = $("#skQ"), status = $("#skStatus"), clear = $("#skClear");
  const words = t => t.toLowerCase().replace(/[^a-z0-9\s\-]/g, " ").split(/\s+/).filter(Boolean);
  function match(text) {
    const t = " " + words(text).join(" ") + " ", score = {}, toks = words(text).filter(w => w.length > 2), areaHit = new Set();
    KEYWORDS.forEach(r => { if (r.w.some(w => w.length <= 3 ? new RegExp("\\b" + w + "\\b").test(t) : t.includes(w))) r.s.forEach(x => { score[x] = 1; }); });
    AREAS.forEach((a, i) => {
      a.skills.forEach(s => { const l = s.toLowerCase(); if (toks.some(w => l.includes(w))) score[s] = 1; });
      const body = (a.name + " " + a.what + " " + a.get + " " + a.ai + " " + a.stages.join(" ")).toLowerCase();
      if (toks.some(w => body.includes(w))) areaHit.add(i);
    });
    return { skills: new Set(Object.keys(score)), areaHit };
  }
  function paint() {
    const v = input.value.trim(), m = v ? match(v) : null; let shown = 0, lit = 0;
    cards.forEach(el => {
      const i = +el.dataset.i; let any = false;
      $$("li", el).forEach(li => { const hit = !!m && m.skills.has(li.dataset.skill); li.classList.toggle("hit", hit); li.classList.toggle("off", !!m && !hit); if (hit) { any = true; lit++; } });
      const show = !m || any || m.areaHit.has(i); el.hidden = !show; if (show) { shown++; el.classList.add("in"); }
    });
    $$(".sk-stage", proc).forEach(s => { s.hidden = !s.querySelector(".sa:not([hidden])"); });
    clear.hidden = !v; proc.classList.toggle("is-search", !!m);
    status.textContent = !m ? "" : shown ? lit + (lit === 1 ? " skill" : " skills") + " in " + shown + (shown === 1 ? " design area" : " design areas") + "." : "No match yet. Try words like website, app, pitch, workshop, video, brand, research or accessibility.";
    rail();
  }
  let t; input.addEventListener("input", () => { clearTimeout(t); t = setTimeout(paint, 120); });
  $("#skSearch").addEventListener("submit", e => { e.preventDefault(); paint(); const first = proc.querySelector(".sa:not([hidden])"); if (first && input.value.trim()) scrollTo({ top: proc.getBoundingClientRect().top + scrollY - 150, behavior: reduce ? "auto" : "smooth" }); });
  clear.addEventListener("click", () => { input.value = ""; paint(); input.focus(); });
  addEventListener("keydown", e => { if (e.key === "/" && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); input.focus(); } if (e.key === "Escape" && document.activeElement === input) { input.value = ""; paint(); } });
  paint();

  /* ---------- who is in the room: unchanged ---------- */
  const box = $("#skCrafts");
  if (box) {
    box.innerHTML = CRAFTS.map((c, i) => `<button type="button" class="sk-card" aria-pressed="false" data-reveal style="--d:${i % 5}"><span class="sk-in"><span class="sk-f"><i>${n2(i + 1)}</i><b>${esc(c[0])}</b></span><span class="sk-b"><em>${esc(c[1])}</em>${c[2].map(x => `<span>${esc(x)}</span>`).join("")}</span></span></button>`).join("");
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.08 });
    $$("#skCrafts [data-reveal]").forEach(e => io.observe(e));
    box.addEventListener("click", e => { const b = e.target.closest(".sk-card"); if (!b) return; b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true")); if (window.sfSound && sfSound.flip) sfSound.flip(); });
  }
})();
