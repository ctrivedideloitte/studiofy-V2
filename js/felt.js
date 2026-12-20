/* 20 Dec: the lime on the home page is tennis-ball felt (assets/felt-lime.webp, a tile that repeats without a seam).
   Text and full stops that are lime get the felt inside their letters; lime boxes (the pillar columns, the lime capability card,
   the pyramid's name bands) get it as their surface. The fy circle in the numbers is drawn separately (app.js). */
(function () {
  const LIME = "rgb(198, 243, 30)";
  function run() {
    document.querySelectorAll(".fstop, .tw-dot, .cy, .bd-hl, .fan-cta, .h-xl span, .h-lg span").forEach(e => {
      if (e.classList.contains("felt-t") || e.closest(".footer")) return;
      if (getComputedStyle(e).color === LIME && !e.children.length) e.classList.add("felt-t");
    });
    document.querySelectorAll(".pl-col, .sv-tile.lime .sv-f, .sv-tile.lime .sv-b").forEach(e => {
      if (!e.classList.contains("felt-b") && getComputedStyle(e).backgroundColor === LIME) e.classList.add("felt-b");
    });
  }
  /* hover: a brushed, lighter patch follows the pointer across the felt, and eases away when it leaves */
  addEventListener("pointermove", e => {
    const t = e.target.closest && e.target.closest(".felt-b, .felt-t"); if (!t) return;
    const r = t.getBoundingClientRect(); t.style.setProperty("--fx", (e.clientX - r.left) + "px"); t.style.setProperty("--fy", (e.clientY - r.top) + "px");
  }, { passive: true });
  document.addEventListener("pointerout", e => { const t = e.target.closest && e.target.closest(".felt-b, .felt-t"); if (t && !(e.relatedTarget && t.contains(e.relatedTarget))) { t.style.setProperty("--fx", "-300px"); t.style.setProperty("--fy", "-300px"); } });
  const go = () => { run(); setTimeout(run, 1200); setTimeout(run, 4000); };
  if (document.readyState === "complete") go(); else addEventListener("load", go);
})();
