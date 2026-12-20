/* 20 Dec: wherever the site is lime, it is tennis-ball felt (assets/felt-lime.webp, a tile that repeats without a seam), on every page.
   - lime text and full stops: the felt inside the letters, edges roughened by a small SVG filter (#feltEdgeT)
   - lime buttons and other small lime pieces: felt with fuzzy, lit edges (SVG filter #feltEdge, cheap at that size)
   - large lime boxes (pillar columns, cards): felt with a baked fuzzy, bevelled edge image (assets/felt-edge.png, drawn as a border image:
     no live filter, so big boxes that move or resize stay fast)
   - the footer box keeps its straight edge (the grass grows from it) and only takes the felt surface
   The fy ball in the numbers and the 3D balls are drawn separately. */
(function () {
  const LIME = "rgb(198, 243, 30)";
  if (!document.getElementById("feltEdge")) {
    const mk = (id, sc, sd, ss) => `<filter id="${id}" x="-6%" y="-6%" width="112%" height="112%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${sc}" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="${sd}" result="b"/><feDiffuseLighting in="b" surfaceScale="${ss}" diffuseConstant="1.22" lighting-color="#ffffff" result="l"><feDistantLight azimuth="225" elevation="55"/></feDiffuseLighting><feComposite in="d" in2="l" operator="arithmetic" k1="1" k2="0" k3="0" k4="0"/></filter>`;
    const d = document.createElement("div"); d.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${mk("feltEdge", 7, 2.4, 5)}${mk("feltEdgeT", 5, 1.1, 1.6)}</svg>`; document.body.appendChild(d.firstChild);
  }
  const SKIP = /^(SVG|CANVAS|IMG|VIDEO|SCRIPT|STYLE|PATH|BR|IFRAME)$/i;
  function run() {
    document.querySelectorAll("body *").forEach(e => {
      if (e.__felt || SKIP.test(e.tagName) || e.namespaceURI !== "http://www.w3.org/1999/xhtml") return;
      const cs = getComputedStyle(e);
      if (cs.backgroundColor === LIME && cs.backgroundImage === "none") {
        e.__felt = 1;
        if (e.matches(".footer-panel, .op-strip, #opener, #opener *, #pt")) { if (e.matches(".footer-panel")) e.classList.add("felt-flat"); return; }
        const r = e.getBoundingClientRect(); if (r.width < 6 || r.height < 6) { e.__felt = 0; return; }
        if (getComputedStyle(e, "::before").content !== "none") { e.classList.add("felt-flat"); return; }   // its ::before is taken: surface only
        if (cs.position === "static") e.classList.add("felt-rel");
        e.classList.add("felt-b", r.height <= 76 ? "felt-s" : "felt-l");
      } else if (cs.color === LIME && !e.children.length && e.textContent.trim() && cs.webkitTextFillColor !== "rgba(0, 0, 0, 0)" && !e.closest("#opener, .felt-b, .felt-flat")) { e.__felt = 1; e.classList.add("felt-t"); }
    });
  }
  /* hover: a brushed, lighter patch follows the pointer across the felt, and goes when it leaves */
  addEventListener("pointermove", e => {
    const t = e.target.closest && e.target.closest(".felt-b, .felt-t, .felt-flat"); if (!t) return;
    const r = t.getBoundingClientRect(); t.style.setProperty("--fx", (e.clientX - r.left) + "px"); t.style.setProperty("--fy", (e.clientY - r.top) + "px");
  }, { passive: true });
  document.addEventListener("pointerout", e => { const t = e.target.closest && e.target.closest(".felt-b, .felt-t, .felt-flat"); if (t && !(e.relatedTarget && t.contains(e.relatedTarget))) { t.style.setProperty("--fx", "-300px"); t.style.setProperty("--fy", "-300px"); } });
  const idle = f => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 200));
  const go = () => { idle(run); setTimeout(() => idle(run), 1600); setTimeout(() => idle(run), 4500); };
  if (document.readyState === "complete") go(); else addEventListener("load", go);
})();
