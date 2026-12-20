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
  const go = () => { run(); setTimeout(run, 1200); setTimeout(run, 4000); };
  if (document.readyState === "complete") go(); else addEventListener("load", go);
})();
