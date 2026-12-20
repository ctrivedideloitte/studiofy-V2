/* Home: the six pillars, after neutomni.com's process columns.
   The section pins; the columns slide up from the bottom, then rise one after another until they all stand
   full height. Each column ends with a link through to its pillar.
   DUMMY CONTENT: until the real six pillars come in, every column says "Pillar name". Add SF.pillars = [[name, line], ...] in data.js to replace it. */
(function () {
  const host = document.querySelector("[data-render='pillars']");
  if (!host || !window.SF) return;
  const sec = host.closest(".pl-sec");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - Math.pow(1 - t, 3);
  const pillars = (SF.pillars || [1, 2, 3, 4, 5, 6].map(i => ["Pillar name", "One line about this pillar goes here. Dummy text."])).map((c, i) => ({ name: c[0], line: c[1], so: c[2] || "", href: "services.html#" + ["prioritize", "innovate", "modernize", "reinvent-with-ai", "assess-optimize", "scale"][i] }));   // each pillar opens its own play on the Services page (the catalogue is merged into it)
  const arrow = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M1 6h10M7 2l4 4-4 4"/></svg>';

  /* a picture waits behind every pillar: it comes up on hover, and the pillar leans towards the pointer. Stand-in pictures until each pillar has its own image or film */
  const PIMG = ["assets/photos/who-1.jpg", "assets/photos/ritual-1.jpg", "assets/photos/who-2.jpg", "assets/photos/ritual-2.jpg", "assets/photos/who-3.jpg", "assets/photos/ritual-3.jpg"];
  host.innerHTML = pillars.map((p, i) => {
    const sp = p.name.indexOf(" "), a = sp > 0 ? p.name.slice(0, sp) : p.name, b = sp > 0 ? p.name.slice(sp + 1) : "";
    return `<article class="pl-col" style="--i:${i}" data-href="${esc(p.href)}">
      <img class="pl-bg" src="${PIMG[i % PIMG.length]}" alt="" loading="lazy" decoding="async">
      <span class="pl-n">${String(i + 1).padStart(2, "0")}</span><span class="pl-line" aria-hidden="true"></span>
      <div class="pl-foot"><h3><span>${esc(a)}</span>${b ? `<em>${esc(b)}</em>` : ""}</h3><p class="pl-q">${esc(p.line)}</p>${p.so ? `<p class="pl-so">${esc(p.so)}</p>` : ""}
      <a class="pl-cta" href="${esc(p.href)}">Explore pillar ${arrow}</a></div></article>`;
  }).join("");
  const cols = [...host.children], n = cols.length;
  if (!reduce && matchMedia("(hover: hover)").matches) cols.forEach(c => {
    c.addEventListener("pointermove", e => { const r = c.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width - 0.5, fy = (e.clientY - r.top) / r.height - 0.5; c.style.setProperty("--ry", (fx * 14).toFixed(2) + "deg"); c.style.setProperty("--rx", (-fy * 5).toFixed(2) + "deg"); });
    c.addEventListener("pointerleave", () => { c.style.setProperty("--ry", "0deg"); c.style.setProperty("--rx", "0deg"); });
  });
  cols.forEach(c => c.addEventListener("click", e => { if (!e.target.closest("a")) location.href = c.dataset.href; }));

  let maxH = 0, minH = 0;
  function measure() {
    maxH = host.clientHeight;
    minH = Math.max(...cols.map(c => c.querySelector(".pl-foot").offsetHeight)) + 8;
    cols.forEach(c => c.querySelector(".pl-foot").style.minHeight = "");
    minH = Math.max(...cols.map(c => c.querySelector(".pl-foot").offsetHeight)) + 8;
    cols.forEach(c => { c.style.setProperty("--mid", Math.round(maxH / 2) + "px"); if (innerWidth > 860) c.querySelector(".pl-foot").style.minHeight = (minH - 8) + "px"; });
  }
  function paint() {
    if (innerWidth <= 860 || reduce) return;
    const r = sec.getBoundingClientRect(), p = clamp(-r.top / Math.max(1, r.height - innerHeight));
    document.body.classList.toggle("pl-on", r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5);
    cols.forEach((c, i) => {
      const enter = ease(clamp((p - i * 0.018) / 0.12));                      // slide up from below
      const rise = ease(clamp((p - 0.1 - i * 0.075) / 0.42));                 // then grow, first column leading
      const h = minH + (maxH - minH) * rise;
      c.style.setProperty("--h", h.toFixed(1) + "px");
      c.style.setProperty("--ty", ((1 - enter) * (minH + 60)).toFixed(1) + "px");
      c.style.setProperty("--no", h > maxH * 0.55 ? 1 : 0);
    });
  }
  let tk = false;
  addEventListener("scroll", () => { if (!tk) { tk = true; requestAnimationFrame(() => { tk = false; paint(); }); } }, { passive: true });
  addEventListener("resize", () => { measure(); paint(); });
  measure(); paint();
  if (document.fonts) document.fonts.ready.then(() => { measure(); paint(); });
})();
