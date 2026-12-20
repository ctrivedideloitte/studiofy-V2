/* F2: the fold is pinned and everything in it follows the scroll. --p goes 0..1 over the pinned stretch (it finishes a little early, so the last step can be read).
   There are two versions of the fold in the page (21 Dec): the light column (.build-beam) and the earlier pyramid drawing (.build-pyr). Only one is shown;
   the switch in the fold picks it and the choice is remembered (localStorage "sfHero"). Each version runs on its own --p.
   The light column is a video scrubbed by --p: nothing until the words are in, then the whole clip between p = T0 and p = T1, then the four moves appear
   round the burnt mark (css/build.css). The clip is encoded with every frame a keyframe, so it can be stepped either way. */
(function () {
  const secs = [...document.querySelectorAll(".build")]; if (!secs.length) return;
  const root = document.documentElement, still = matchMedia("(prefers-reduced-motion: reduce)").matches || innerWidth <= 860;
  const paints = [];
  secs.forEach(sec => {
    if (still) { sec.style.setProperty("--p", 1); return; }
    const vid = sec.querySelector(".bd-vid"), T0 = 0.26, T1 = 0.78;
    let last = -1, p = 0, cur = 0, loop = 0, ready = false;
    const load = () => { if (!vid || vid.src) return; vid.src = vid.dataset.src; vid.preload = "auto"; vid.load(); vid.addEventListener("loadeddata", () => { ready = true; kick(); }, { once: true }); };
    /* the clip's time follows the scroll with a little lag, so a fast swipe still reads as the light coming down, not a jump cut */
    const step = () => { loop = 0; if (!ready || !vid.duration) return;
      const want = Math.min(1, Math.max(0, (p - T0) / (T1 - T0))) * (vid.duration - 0.05);
      cur += (want - cur) * 0.16; if (Math.abs(want - cur) < 0.012) cur = want;
      if (!vid.seeking && Math.abs(vid.currentTime - cur) > 0.015) vid.currentTime = cur;
      if (cur !== want || vid.seeking) loop = requestAnimationFrame(step); };
    const kick = () => { if (vid && !loop) loop = requestAnimationFrame(step); };
    paints.push(() => { const r = sec.getBoundingClientRect(); if (!r.height) return;   // the version not shown
      const span = Math.max(1, r.height - innerHeight);
      /* the heading starts as the fold comes in, so the screen is never empty */
      p = Math.min(1, Math.max(0, (innerHeight * 0.55 - r.top) / (span * 0.92 + innerHeight * 0.55)));
      if (r.top < innerHeight * 2.5 && r.bottom > -innerHeight) load();
      if (Math.abs(p - last) > 0.0005) { last = p; sec.style.setProperty("--p", p.toFixed(4)); kick(); } });
  });
  let raf = 0; const paint = () => { raf = 0; paints.forEach(f => f()); };
  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(paint); }, { passive: true });
  addEventListener("resize", paint); paint();

  /* the switch */
  const which = () => (root.dataset.hero === "pyr" ? "pyr" : "beam");
  const mark = () => document.querySelectorAll(".hero-sw button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.hero === which())));
  mark();
  document.addEventListener("click", e => { const b = e.target.closest(".hero-sw button"); if (!b || b.dataset.hero === which()) return;
    root.dataset.hero = b.dataset.hero; try { localStorage.setItem("sfHero", b.dataset.hero); } catch (err) {}
    secs.forEach(x => { x.id = (x.classList.contains("build-pyr") === (which() === "pyr")) ? "statement" : "statement-alt"; });
    mark();
    const now = secs.find(s => s.offsetHeight > 2); if (now) scrollTo({ top: now.getBoundingClientRect().top + scrollY + 2, behavior: "instant" });   // the two versions differ in length: start the chosen one from its top
    dispatchEvent(new Event("resize")); paint(); });
})();
