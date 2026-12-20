/* Performance pass (15 Dec), home page.
   1. Pictures are decoded ahead of time. A lazy image used to be fetched and decoded the moment its fold scrolled in, on the main thread,
      which is the stutter at the start of a fold. Once the page has loaded, while the browser is idle, every picture is fetched and decoded
      one at a time, so a fold arrives with its pictures ready.
   2. The corner showreel chip pauses while the page travels between folds and plays again when it lands. */
(function () {
  const idle = window.requestIdleCallback || (fn => setTimeout(() => fn({ timeRemaining: () => 8 }), 120));
  function warm() {
    const imgs = [...document.querySelectorAll("main img[src], #site-footer img[src]")].filter(i => i.getAttribute("src") && (!i.complete || !i.naturalWidth || i.loading === "lazy"));
    let k = 0;
    const next = () => idle(() => {
      if (k >= imgs.length) return;
      const im = imgs[k++];
      im.loading = "eager"; im.decoding = "async";
      const done = () => next();
      if (im.complete && im.naturalWidth) (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(done);
      else { im.addEventListener("load", () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(done), { once: true }); im.addEventListener("error", done, { once: true }); }
    }, { timeout: 1500 });
    next();
  }
  if (document.readyState === "complete") setTimeout(warm, 1200); else addEventListener("load", () => setTimeout(warm, 1200), { once: true });

  /* the chip video rests while the page is moving */
  const root = document.documentElement;
  new MutationObserver(() => {
    const v = window.__sfChipVideo; if (!v || v.hidden) return;
    if (root.classList.contains("sf-folding")) { if (!v.paused) { v.pause(); v.__sfHeld = true; } }
    else if (v.__sfHeld && !document.body.classList.contains("lock") && !document.hidden) { v.__sfHeld = false; v.play().catch(() => {}); }
  }).observe(root, { attributes: true, attributeFilter: ["class"] });
})();

/* 20 Dec: a fold that is off screen stops its looping CSS animations (they still cost style work every frame even when unseen) */
(function () {
  if (!("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("is-off", !e.isIntersecting)), { rootMargin: "200px 0px" });
  const watch = () => document.querySelectorAll("main > section, main > div, footer.footer").forEach(s => io.observe(s));
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", watch); else watch();
  setTimeout(watch, 1500);   // the footer is written in a moment after load
})();
