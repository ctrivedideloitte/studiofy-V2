/* Skills catalogue. Skills, not levels.
   K.skills and K.at are from the Expectations Framework 2026, Experience Design (via the content prototype of 16 Dec 2026): the six skills, and for each of the seven
   steps of growth the first "table stakes" line of that skill, word for word. The steps are shown without designations, on purpose.
   K.crafts is a DRAFT written for this page (the studio has not supplied its craft list yet): replace it with the real one. */
(function () {
  const $ = (s, r = document) => r.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const K = (window.SF_CONTENT && window.SF_CONTENT.skills) || { intro: "", skills: [], at: [], crafts: [] };   // edited at /admin (js/content.js)
  
  $("#skLede").textContent = [K.intro, K.introTail].filter(Boolean).join(" ");
  const n2 = i => String(i).padStart(2, "0"), tones = ["lime", "ink", "cyan", "paper", "ink", "line"];
  let cur = 0, step = 0;
  const six = $("#skSix"), stairs = $("#skStairs"), line = $("#skLine"), name = $("#skName");
  six.innerHTML = K.skills.map((k, i) => { const cut = k.body.indexOf(". ") + 1; return `<button type="button" class="sk-tile ${tones[i]}" aria-pressed="${i === 0}" data-i="${i}" data-reveal style="--d:${i % 3}"><i>${n2(i + 1)}</i><h3>${esc(k.name)}</h3><p><b>${esc(k.body.slice(0, cut))}</b>${esc(k.body.slice(cut))}</p><span class="sk-go">See how it grows</span></button>`; }).join("");
  stairs.innerHTML = K.at.map((_, i) => `<button type="button" class="sk-stair" style="--k:${i}" aria-pressed="${i === 0}" aria-label="Step ${i + 1} of ${K.at.length}"><b>${i + 1}</b></button>`).join("");
  const paint = quiet => {
    const k = K.skills[cur];
    [...six.children].forEach((b, i) => b.setAttribute("aria-pressed", String(i === cur)));
    [...stairs.children].forEach((b, i) => { b.setAttribute("aria-pressed", String(i === step)); b.classList.toggle("done", i < step); });
    name.textContent = k.name + " · step " + (step + 1) + " of " + K.at.length;
    line.classList.remove("sw"); void line.offsetWidth; line.textContent = K.at[step][k.id]; line.classList.add("sw");
    if (!quiet && window.sfSound && sfSound.pop) sfSound.pop(step);
  };
  six.addEventListener("click", e => { const b = e.target.closest(".sk-tile"); if (!b) return; cur = +b.dataset.i; paint(); $("#skGrow").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" }); });
  [...stairs.children].forEach((b, i) => { b.addEventListener("click", () => { step = i; paint(); }); b.addEventListener("pointerenter", () => { if (step !== i) { step = i; paint(); } }); });
  stairs.addEventListener("keydown", e => { if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return; e.preventDefault(); step = Math.max(0, Math.min(K.at.length - 1, step + (e.key === "ArrowRight" ? 1 : -1))); paint(); stairs.children[step].focus(); });
  paint(true);
  $("#skCrafts").innerHTML = K.crafts.map((c, i) => `<button type="button" class="sk-card" aria-pressed="false" data-reveal style="--d:${i % 5}"><span class="sk-in"><span class="sk-f"><i>${n2(i + 1)}</i><b>${esc(c[0])}</b></span><span class="sk-b"><em>${esc(c[1])}</em>${c[2].map(x => `<span>${esc(x)}</span>`).join("")}</span></span></button>`).join("");
  /* these are built after the site's own reveal pass has run, so they reveal themselves */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.08 });
  document.querySelectorAll("#skSix [data-reveal], #skCrafts [data-reveal]").forEach(e => io.observe(e));
  $("#skCrafts").addEventListener("click", e => { const b = e.target.closest(".sk-card"); if (!b) return; b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true")); if (window.sfSound && sfSound.flip) sfSound.flip(); });
  $("#skCrafts").addEventListener("pointerover", e => { const b = e.target.closest(".sk-card"); if (b && !b.dataset.h) { b.dataset.h = 1; if (window.sfSound && sfSound.flip) sfSound.flip(); b.addEventListener("pointerleave", () => delete b.dataset.h, { once: true }); } });
})();
