/* DEV ONLY (20 Dec): a small menu, bottom-left on every page, to jump fold by fold instead of scrolling. Remove this file and its
   <script> tag before the event. The list is read from the page: every top-level fold, plus each number of the numbers fold on Home. */
(function () {
  function label(el, i) {
    const h = el.querySelector("h1, h2, .h-xl, .h-lg, .pl-kicker, .sign, .tw-title, h3");
    let t = h ? h.textContent.replace(/\s+/g, " ").trim() : "";
    if (!t) t = el.id || (typeof el.className === "string" ? el.className.split(" ")[0] : "") || el.tagName.toLowerCase();
    return (i + 1) + ". " + (t.length > 34 ? t.slice(0, 33) + "…" : t);
  }
  function build() {
    const box = document.querySelector(".devnav") || Object.assign(document.createElement("div"), { className: "devnav" });
    const top = el => Math.round(el.getBoundingClientRect().top + scrollY), items = [];
    let folds = [...document.querySelectorAll("main > section, main > div, main > article, main section[id], main article[id], .bookend, footer.footer")].filter(e => e.offsetHeight > 120 && getComputedStyle(e).position !== "fixed");
    folds = folds.filter(e => !folds.some(o => o !== e && o.contains(e) && o.offsetHeight < e.offsetHeight * 1.15));   // drop a wrapper's only child
    folds.forEach(el => {
      const pinned = el.offsetHeight > innerHeight * 1.6 && el.querySelector("[class*=sticky], [class*=pin]");
      if (el.classList.contains("stat-section") || (window.__sfStat && window.__sfStat.sec === el)) { window.__sfStat.stops().forEach((y, k) => items.push({ t: "Numbers " + (k + 1), y })); return; }
      items.push({ el, y: top(el) });
      if (pinned) items.push({ el, y: top(el) + el.offsetHeight - innerHeight, end: 1 });   // a pinned fold: its start and its finished state
    });
    items.sort((a, b) => a.y - b.y);
    box.innerHTML = `<b>Fold</b><button type="button" data-d="-1" aria-label="Previous fold">←</button><select aria-label="Jump to fold">${items.map((it, i) => `<option value="${it.y}">${it.t ? (i + 1) + ". " + it.t : label(it.el, i) + (it.end ? " (end)" : "")}</option>`).join("")}</select><button type="button" data-d="1" aria-label="Next fold">→</button>`;
    if (!box.parentNode) document.body.appendChild(box);
    const sel = box.querySelector("select"), ys = items.map(i => i.y);
    const go = y => scrollTo({ top: y, behavior: "instant" });
    const cur = () => { let k = 0; ys.forEach((y, i) => { if (scrollY >= y - 4) k = i; }); return k; };
    sel.onchange = () => go(+sel.value);
    box.querySelectorAll("button").forEach(b => b.onclick = () => { const k = Math.max(0, Math.min(ys.length - 1, cur() + +b.dataset.d)); go(ys[k]); });
    let tk = 0; addEventListener("scroll", () => { if (tk) return; tk = requestAnimationFrame(() => { tk = 0; sel.selectedIndex = cur(); }); }, { passive: true });
    sel.selectedIndex = cur();
  }
  const start = () => { setTimeout(build, 1500); setTimeout(build, 5000); };
  if (document.readyState === "complete") start(); else addEventListener("load", start);
})();
