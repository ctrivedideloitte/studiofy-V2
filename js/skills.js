/* Crafts: the skills catalogue as the process (23 Dec, third pass).
   Content is the Skills catalog v7 page, word for word: eight design areas, each with what we do, our skills, what you get and working with AI, and its process tags.
   - The ask box: type what you are looking for; a one-line reply is typed out and the skills it takes are listed by stage. It is keyword matching (KEYWORDS, from the
     content prototype, skill names matched to v7) with written replies (js/content.js: skills.ask), not a language model.
   - The map: the three stages in one line with their areas, and "Across every stage" under all three.
   - The folds: one per design area. A small looping drawing shows what the area does (ART), the three steps come in one after the other, and the AI panel is its own piece.
   - The side nav is one sticky column: one number that changes with the stage, the stages, and the areas of the stage in view.
   Areas are edited at /admin (js/content.js: skills.areas). */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const K = (window.SF_CONTENT && window.SF_CONTENT.skills) || {};
  const AREAS = K.areas || [], ASK = K.ask || {};
  const STAGES = ["Discover & define", "Design & prototype", "Test & launch"], ACROSS = "Across every stage";
  const TONE = { "Discover & define": "cyan", "Design & prototype": "lime", "Test & launch": "white", "Across every stage": "paper" };
  const n2 = i => String(i).padStart(2, "0"), reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stageNo = st => STAGES.indexOf(st) < 0 ? "01\u201303" : n2(STAGES.indexOf(st) + 1);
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
  const SPARK = '<svg class="sp" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M10 2Q11 12 20 13Q11 14 10 24Q9 14 0 13Q9 12 10 2"/><path class="sp2" fill="currentColor" d="M19 0Q19.5 4.5 24 5Q19.5 5.5 19 10Q18.5 5.5 14 5Q18.5 4.5 19 0"/></svg>';

  /* ---------- the drawings: one per area, lines only, looping while the fold is in view ---------- */
  const svg = b => `<svg viewBox="0 0 320 260" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${b}</svg>`;
  const dots = (pts, cls) => pts.map((p, i) => `<circle class="${cls}" cx="${p[0]}" cy="${p[1]}" r="${p[4] || 7}" style="--dx:${p[2]}px;--dy:${p[3]}px;--i:${i}"/>`).join("");
  const ART = {
    /* notes scattered, then grouped by theme, then ranked */
    research: svg(dots([[62, 70, 40, 60], [84, 62, -30, 90], [72, 90, 120, 20], [52, 92, 200, -20], [150, 66, -90, 70], [172, 74, 60, 80], [158, 92, -20, -30], [246, 70, -150, 50], [266, 82, -60, 90], [252, 94, 30, -40]], "a-gather acc") +
      `<g class="a-rank"><rect x="40" y="150" width="56" height="84" rx="6" class="accf" style="--i:0"/><rect x="132" y="178" width="56" height="56" rx="6" style="--i:1"/><rect x="224" y="202" width="56" height="32" rx="6" style="--i:2"/></g><path d="M24 234h272" opacity=".5"/>`),
    /* a journey; one moment is picked to invest in first */
    strategy: svg(`<path class="a-draw" pathLength="100" d="M22 196C70 196 76 92 128 92S186 176 232 150 270 70 300 60"/>` +
      [[22, 196], [128, 92], [200, 160], [300, 60]].map((p, i) => `<circle class="a-pop" cx="${p[0]}" cy="${p[1]}" r="8" fill="#151513" style="--i:${i}"/>`).join("") +
      `<g class="a-pick"><circle cx="128" cy="92" r="20" class="acc"/><circle cx="128" cy="92" r="8" class="accf"/><path class="acc" d="M128 62V30h34l-8 10 8 10h-34"/></g>`),
    /* a screen is put together, then clicked through */
    interaction: svg(`<rect x="50" y="18" width="220" height="224" rx="16"/><path d="M50 52h220" opacity=".5"/><circle cx="68" cy="35" r="3"/><circle cx="82" cy="35" r="3"/>
      <rect class="a-in" x="70" y="70" width="180" height="56" rx="8" style="--i:0"/><rect class="a-in" x="70" y="138" width="84" height="40" rx="8" style="--i:1"/><rect class="a-in" x="166" y="138" width="84" height="40" rx="8" style="--i:2"/>
      <rect class="a-in a-btn" x="70" y="192" width="180" height="32" rx="16" style="--i:3"/><path class="a-cursor" fill="#fff" stroke="#151513" stroke-width="2" d="M0 0l0 26 7-6 5 12 6-3-5-11 9-1z"/>`),
    /* one mark, tried in a few shapes and colours */
    brand: svg(`<rect class="a-morph accf" x="46" y="40" width="110" height="110"/><text x="176" y="140" font-size="96" font-weight="700" fill="currentColor" stroke="none" letter-spacing="-6">Aa</text>` +
      [0, 1, 2, 3, 4].map(i => `<circle class="a-sw s${i}" cx="${62 + i * 49}" cy="206" r="18" style="--i:${i}"/>`).join("")),
    /* lines are written; one is rewritten */
    words: svg([[40, 60, 240], [40, 96, 200], [40, 132, 220], [40, 168, 150]].map((l, i) => `<rect class="a-type${i === 1 ? " a-old" : ""}" x="${l[0]}" y="${l[1]}" width="${l[2]}" height="14" rx="7" fill="currentColor" stroke="none" style="--i:${i}"/>`).join("") +
      `<rect class="a-new accf" x="40" y="96" width="232" height="14" rx="7" stroke="none"/><rect class="a-caret accf" x="198" y="162" width="4" height="26" rx="2" stroke="none"/><path class="a-strike acc" d="M34 103h214"/>`),
    /* the focus moves through each control; each one passes */
    accessibility: svg([0, 1, 2].map(i => `<rect x="50" y="${40 + i * 66}" width="220" height="48" rx="10" opacity=".55"/><path d="M96 ${64 + i * 66}h120" opacity=".55"/><path class="a-tick acc" pathLength="100" d="M236 ${64 + i * 66}l8 8 14-16" style="--i:${i}"/>`).join("") +
      `<rect class="a-focus acc" x="42" y="32" width="236" height="64" rx="16" stroke-width="3.5"/><g opacity=".7"><rect x="62" y="56" width="20" height="16" rx="4"/><rect x="62" y="122" width="20" height="16" rx="4"/><rect x="62" y="188" width="20" height="16" rx="4"/></g>`),
    /* a storyboard runs past, frame by frame */
    film: svg(`<g class="a-strip">` + [0, 1, 2, 3, 4].map(i => `<g transform="translate(${20 + i * 150} 60)"><rect width="134" height="100" rx="10"/><circle cx="${30 + (i % 3) * 30}" cy="${36 + (i % 2) * 18}" r="${10 + (i % 2) * 6}" ${i % 2 ? 'class="accf"' : ""}/><path d="M8 ${86 - (i % 3) * 8}l36-${22 + i * 2} 30 18 26-${14 + i} 26 ${20}" opacity=".7"/></g>`).join("") + `</g>
      <path d="M0 40h320M0 180h320" opacity=".5"/><g class="a-play"><circle cx="160" cy="218" r="22" class="accf"/><path d="M153 208l18 10-18 10z" fill="#151513" stroke="#151513"/></g>`),
    /* several tracks fall into one line, with shared review points */
    leadership: svg([0, 1, 2].map(r => `<path d="M28 ${70 + r * 60}h264" opacity=".35"/>` + dots([0, 1, 2, 3].map(c => [52 + c * 72, 70 + r * 60, 0, [[-22, 18, -12, 24], [16, -20, 22, -14], [-14, 20, -24, 12]][r][c], 9]), "a-align" + (r === 0 ? " accf" : ""))).join("") +
      [0, 1, 2, 3].map(c => `<path class="a-mile acc" pathLength="100" d="M${52 + c * 72} 44v172" style="--i:${c}"/>`).join(""))
  };

  /* ---------- build ---------- */
  if ($("#skSub") && K.sub) $("#skSub").innerHTML = '<span>&amp;</span> ' + esc(K.sub);
  const order = STAGES.concat([ACROSS]), byStage = st => AREAS.map((a, i) => i).filter(i => AREAS[i].main === st);
  const seq = order.flatMap(byStage);
  const aiText = t => esc(t).replace(/\bAI\b/g, '<b class="ai-w">AI</b>');
  $("#skFolds").innerHTML = seq.map(i => { const a = AREAS[i]; return `<article class="sa ${TONE[a.main]}" id="${esc(a.id)}" data-i="${i}" aria-labelledby="sa-${esc(a.id)}">
    <header class="sa-top"><div class="sa-tags">${a.stages.map(t => `<span class="sa-tag ${TONE[t] || ""}"><i>${stageNo(t)}</i>${esc(t)}</span>`).join("")}</div><h3 id="sa-${esc(a.id)}">${esc(a.name)}</h3></header>
    <div class="sa-body">
      <div class="sa-art">${ART[a.id] || ""}</div>
      <div class="sa-flow">
        <div class="sa-step" style="--s:0"><h4>What we do</h4><p>${esc(a.what)}</p></div>
        <div class="sa-step sa-skills" style="--s:1"><h4>Our skills</h4><ul role="list">${a.skills.map((s, k) => `<li data-skill="${esc(s)}" style="--k:${k}">${esc(s)}</li>`).join("")}</ul></div>
        <div class="sa-step sa-get" style="--s:2"><h4>What you get</h4><p>${esc(a.get)}</p></div>
      </div>
    </div>
    <div class="sa-ai"><span class="sa-ai-ic">${SPARK}</span><div><h4>Working with AI</h4><p>${aiText(a.ai)}</p></div></div>
  </article>`; }).join("");
  $("#skMap").innerHTML = `<div class="sk-map-row">${STAGES.map((st, s) => `<div class="sk-mc ${TONE[st]}" style="--s:${s}"><a class="sk-mh" href="#${esc(AREAS[byStage(st)[0]].id)}"><b>${n2(s + 1)}</b><span>${esc(st)}</span></a><ul role="list">${byStage(st).map(i => `<li><a href="#${esc(AREAS[i].id)}">${esc(AREAS[i].name)}</a></li>`).join("")}</ul></div>`).join("")}</div>` +
    byStage(ACROSS).map(i => `<a class="sk-mx" href="#${esc(AREAS[i].id)}"><span>${esc(ACROSS)}</span><b>${esc(AREAS[i].name)}</b></a>`).join("");
  $("#skNav").innerHTML = `<div class="sk-now"><b id="skNum">01</b></div><ol role="list">${order.map(st => `<li class="sk-ns ${TONE[st]}" data-stage="${esc(st)}"><a href="#${esc(AREAS[byStage(st)[0]].id)}">${esc(st)}</a><ul role="list">${byStage(st).map(i => `<li data-i="${i}"><a href="#${esc(AREAS[i].id)}">${esc(AREAS[i].name)}</a></li>`).join("")}</ul></li>`).join("")}</ol>`;

  /* ---------- the nav follows the fold in view ---------- */
  const cards = $$(".sa"), num = $("#skNum"), nav = $("#skNav"), proc = $("#skProc");
  let cur = -1;
  /* 23 Dec (4): the folds stack. Each area sticks under the menu and the next one slides up over it (no snapping: the page scrolls as it always does), the one underneath sinks back a little. */
  const folds = $("#skFolds"), stackOK = () => innerWidth > 1000 && innerHeight >= 720 && !reduce;
  let stack = false, tops = [];
  function measure() { stack = stackOK() && cards.every(c => c.offsetHeight <= innerHeight - 100); folds.classList.toggle("is-stack", stack); const gap = parseFloat(getComputedStyle(folds).rowGap) || 0; let y = folds.getBoundingClientRect().top + scrollY; tops = cards.map(c => { const t = y; y += c.offsetHeight + gap + (parseFloat(getComputedStyle(c).marginBottom) || 0); return t; }); }
  function follow() {
    const line = stack ? 100 : innerHeight * 0.5; let k = 0;
    cards.forEach((c, n) => { if (tops[n] - scrollY <= line + (stack ? innerHeight * 0.45 : 0)) k = n; });
    if (stack) cards.forEach((c, n) => { const nx = cards[n + 1]; const p = nx ? Math.max(0, Math.min(1, (100 + c.offsetHeight - (tops[n + 1] - scrollY)) / c.offsetHeight)) : 0; c.style.setProperty("--cover", p.toFixed(3)); }); else cards.forEach(c => c.style.removeProperty("--cover"));
    cards.forEach((c, n) => { if (tops[n] - scrollY < innerHeight * 0.82) c.classList.add("seen"); });
    const best = cards[k], i = +best.dataset.i; if (i === cur) return; cur = i;
    const a = AREAS[i];
    cards.forEach(c => { const on = c === best; c.classList.toggle("is-now", on); if (on) c.classList.add("seen"); });
    $$(".sk-ns", nav).forEach(li => li.classList.toggle("on", li.dataset.stage === a.main));
    $$(".sk-ns li", nav).forEach(li => li.classList.toggle("on", +li.dataset.i === i));
    nav.className = "sk-nav " + TONE[a.main];
    const t = stageNo(a.main); if (num.textContent !== t) { num.classList.remove("sw"); void num.offsetWidth; num.textContent = t; num.classList.add("sw"); num.classList.toggle("wide", t.length > 2); }
  }
  let tick = 0; const onScroll = () => { if (!tick) tick = requestAnimationFrame(() => { tick = 0; follow(); }); };
  measure(); addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", () => { measure(); cur = -1; onScroll(); }); addEventListener("load", () => { measure(); follow(); }); follow();
  if (window.ResizeObserver) new ResizeObserver(() => { measure(); onScroll(); }).observe(document.body);
  const jump = e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const t = document.getElementById(a.getAttribute("href").slice(1)); if (!t) return; e.preventDefault(); const n = cards.indexOf(t); scrollTo({ top: (n >= 0 ? tops[n] : t.getBoundingClientRect().top + scrollY) - 98, behavior: reduce ? "auto" : "smooth" }); };
  nav.addEventListener("click", jump); $("#skMap").addEventListener("click", jump);
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.2 });
  io.observe($("#skMap")); io.observe($("#skAsk"));

  /* ---------- the ask box ---------- */
  const input = $("#skQ"), reply = $("#skReply"), say = $("#skSay"), need = $("#skNeed");
  $("#skAskH").textContent = ASK.title || ""; input.placeholder = ASK.placeholder || ""; $("#skGo").textContent = ASK.button || "Ask";
  const STOP = new Set("for the and our with you can need want looking project help get make some new have that this design designer designers your someone who are what how".split(" "));
  const words = t => t.toLowerCase().replace(/[^a-z0-9\s\-]/g, " ").split(/\s+/).filter(Boolean);
  function match(text) {
    const t = " " + words(text).join(" ") + " ", hit = new Set(), toks = words(text).filter(w => w.length > 2 && !STOP.has(w)); let top = -1, topN = 0;
    KEYWORDS.forEach((r, g) => { const n = r.w.filter(w => w.length <= 3 ? new RegExp("\\b" + w + "\\b").test(t) : t.includes(w)).length; if (n) { r.s.forEach(x => hit.add(x)); if (n > topN) { topN = n; top = g; } } });
    AREAS.forEach(a => a.skills.forEach(s => { const l = s.toLowerCase(); if (toks.some(w => l.includes(w))) hit.add(s); }));
    return { hit, top };
  }
  let typing = 0;
  function type(el, text, done) { clearInterval(typing); if (reduce) { el.textContent = text; done && done(); return; } let n = 0; el.textContent = ""; el.classList.add("typing"); typing = setInterval(() => { n += 2; el.textContent = text.slice(0, n); if (n >= text.length) { clearInterval(typing); el.classList.remove("typing"); done && done(); } }, 22); }
  function mark(hit) { $$(".sa li[data-skill]").forEach(li => { li.classList.toggle("hit", !!hit && hit.has(li.dataset.skill)); li.classList.toggle("off", !!hit && hit.size > 0 && !hit.has(li.dataset.skill)); }); $$(".sk-ns li", nav).forEach(li => li.classList.toggle("has", !!hit && AREAS[+li.dataset.i].skills.some(s => hit.has(s)))); }
  function ask() {
    const v = input.value.trim(); if (!v) return clearAll();
    const m = match(v); reply.hidden = false; need.innerHTML = ""; need.classList.remove("in");
    if (!m.hit.size) { mark(null); type(say, ASK.none || ""); return; }
    const groups = order.map(st => ({ st, rows: byStage(st).map(i => ({ i, sk: AREAS[i].skills.filter(s => m.hit.has(s)) })).filter(r => r.sk.length) })).filter(g => g.rows.length);
    const n = m.hit.size, quip = m.top >= 0 && ASK.quips && ASK.quips[m.top] ? ASK.quips[m.top][1] + " " : "";
    const count = (groups.length === 1 ? ASK.countOne || ASK.count || "" : ASK.count || "").replace("{n}", n).replace("{m}", groups.length);
    mark(m.hit);
    type(say, quip + count, () => {
      need.innerHTML = groups.map((g, k) => `<div class="sk-ng ${TONE[g.st]}" style="--k:${k}"><span class="sk-ngh"><i>${stageNo(g.st)}</i>${esc(g.st)}</span>${g.rows.map(r => `<a class="sk-nr" href="#${esc(AREAS[r.i].id)}"><b>${esc(AREAS[r.i].name)}</b><span>${r.sk.map(s => `<em>${esc(s)}</em>`).join("")}</span></a>`).join("")}</div>`).join("");
      requestAnimationFrame(() => need.classList.add("in"));
    });
    if (window.sfSound && sfSound.pop) sfSound.pop(0);
  }
  function clearAll() { clearInterval(typing); input.value = ""; reply.hidden = true; say.textContent = ""; need.innerHTML = ""; mark(null); }
  $("#skSearch").addEventListener("submit", e => { e.preventDefault(); ask(); });
  $("#skClear").addEventListener("click", () => { clearAll(); input.focus(); });
  need.addEventListener("click", jump);
})();
