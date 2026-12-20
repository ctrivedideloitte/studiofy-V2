/* Fold by fold (home page, desktop with a mouse or trackpad).
   Inside a fold the page scrolls as it always did: smooth and continuous, so a fold's own scroll animation (the statement lighting up,
   the numbers, the cards, the pillars, the team zoom) plays at its normal speed under your finger. The only difference: the scroll stops
   at the fold's edges. At the end of a fold, a fresh swipe (or key press) carries the whole page to the start of the next fold in one eased
   move; at the start of a fold, a fresh swipe up carries it back to where the previous fold ends. The swipe that brings you to an edge never
   jumps on its own, so nobody skips a fold by accident.
   Left alone: touch screens (native scrolling), reduced motion, a wheel inside something that scrolls on its own, and the moments the
   showreel holds the page (body.lock). A scrollbar drag or a link jump still works; the next gesture carries on from wherever you are. */
(function () {
  if (document.body.dataset.page !== "home") return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, fine = matchMedia("(pointer: fine)").matches;
  if (reduce || !fine) return;
  const se = document.scrollingElement || document.documentElement, root = document.documentElement;
  const maxY = () => se.scrollHeight - innerHeight;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const JUMP = 850;
  const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  /* the folds: where each one starts, and where its own scrolling ends (top + height - one screen; the same as top for a fold that fits) */
  function folds() {
    const vh = innerHeight, M = maxY(), out = [];
    document.querySelectorAll("main > section, main > div, #site-footer").forEach(f => {
      const h = f.offsetHeight; if (h < 2) return;
      const top = Math.round(f.getBoundingClientRect().top + scrollY);
      let end = Math.max(top, Math.round(top + h - vh));
      if (typeof f.__foldEnd === "function") end = Math.max(top, Math.min(end, f.__foldEnd()));   // a fold may end before its box does (its pinned stage must not slide away)
      out.push({ top: Math.min(top, M), end: Math.min(M, end) });
    });
    out.sort((a, b) => a.top - b.top);
    if (out.length) out[out.length - 1].end = M;                             // the last fold runs to the bottom of the page
    return out;
  }
  const foldAt = (F, y) => F.find(f => y >= f.top - 2 && y <= f.end + 2);

  /* two kinds of motion: the glide (inside a fold, eased towards a target like the old smooth scroll) and the jump (between folds, a fixed ease) */
  let mode = "", raf = 0, cur = 0, target = 0, last = 0, from = 0, to = 0, t0 = 0, setY = 0;
  let blocked = false, blockedAt = 0, edgeKey = "", edgeSince = 0, edgeAcc = 0;
  function glide(now) {
    const dt = Math.max(0.001, Math.min(0.05, (now - last) / 1000 || 0.016)); last = now;
    cur += (target - cur) * (1 - Math.exp(-dt * 8.5));
    if (Math.abs(target - cur) < 0.4) cur = target;
    setY = Math.round(cur); scrollTo(0, cur);
    raf = cur === target ? (mode = "", 0) : requestAnimationFrame(glide);
  }
  function jumpStep(now) {
    const t = Math.min(1, (now - t0) / JUMP);
    setY = Math.round(from + (to - from) * ease(t)); scrollTo(0, setY);
    if (t < 1) { raf = requestAnimationFrame(jumpStep); return; }
    raf = 0; mode = ""; blocked = true; blockedAt = performance.now(); edgeKey = ""; root.classList.remove("sf-folding"); dispatchEvent(new Event("sf:fold"));
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; if (mode === "jump") root.classList.remove("sf-folding"); mode = ""; }
  function jump(y) {
    stop();
    from = scrollY; to = clamp(Math.round(y), 0, maxY()); if (Math.abs(to - from) < 2) return;
    t0 = performance.now(); mode = "jump"; root.classList.add("sf-folding");
    raf = requestAnimationFrame(jumpStep);
  }
  function glideBy(dy, lo, hi) {
    if (mode !== "glide") { stop(); cur = target = scrollY; last = performance.now(); mode = "glide"; }
    target = clamp(target + dy, lo, hi);
    if (!raf) raf = requestAnimationFrame(glide);
  }
  /* a scrollbar drag or a link jump while we move: let go */
  addEventListener("scroll", () => { if (raf && Math.abs(scrollY - setY) > 60) stop(); }, { passive: true });

  /* one input step. fresh = the start of a new gesture (or a key press): only a fresh input may cross into another fold */
  function step(dy, fresh) {
    const F = folds(); if (!F.length) return;
    const dir = Math.sign(dy);
    if (mode === "jump") return;                                              // travelling between folds: let it land first, so no fold is skipped
    const y = mode === "glide" ? target : scrollY;
    const f = foldAt(F, y);
    if (!f) {                                                                // between folds (after a scrollbar drag): go to the nearest one in that direction
      const n = dir > 0 ? F.find(g => g.top > y) : [...F].reverse().find(g => g.end < y);
      if (n) jump(dir > 0 ? n.top : n.end);
      return;
    }
    const i = F.indexOf(f);
    /* the work fold: once its own scroll is done, the wheel turns the deck of case studies, card by card, before the page moves on */
    /* the work fold: with the pointer on a card the wheel turns the cards sideways (round and round); anywhere else the page moves on */
    const fan = window.__sfFan;
    if (fan && fan.sec && fan.over && fan.over() && fan.sec.contains(document.elementFromPoint(innerWidth / 2, innerHeight / 2))) { fan.turn(dy); edgeKey = ""; return; }
    /* the numbers fold: every fresh swipe moves exactly one number on (or back); the swipe's tail does nothing */
    const st = window.__sfStat;
    if (st && st.sec && Math.abs(st.sec.getBoundingClientRect().top + scrollY - f.top) < 4) {
      const S = st.stops();
      if (y < S[0] - 2 && dir > 0) { if (fresh) { edgeKey = ""; jump(S[0]); } return; }                 // arriving: the first number first, never skipped
      if (y > S[S.length - 1] + 2 && dir < 0) { if (fresh) { edgeKey = ""; jump(S[S.length - 1]); } return; }
      let k = 0; S.forEach((v, j) => { if (Math.abs(v - y) < Math.abs(S[k] - y)) k = j; });
      const nk = k + (dir > 0 ? 1 : -1);
      if (nk >= 0 && nk < S.length) { if (fresh) { edgeKey = ""; jump(S[nk]); } return; }
      /* past the last number (or before the first): one swipe leaves the fold straight away, no slow glide through its tail */
      if (fresh) { const nb = dir > 0 ? F[i + 1] : F[i - 1]; edgeKey = ""; jump(nb ? (dir > 0 ? nb.top : nb.end) : (dir > 0 ? f.end : f.top)); }
      return;
    }
    const atEnd = dir > 0 && y >= f.end - 1, atStart = dir < 0 && y <= f.top + 1;
    if (atEnd || atStart) {
      /* at an edge. A fresh swipe crosses at once. Someone who simply keeps scrolling crosses too: after the page has rested at the
         edge for a moment, a little more scrolling in the same direction carries it over, so nobody is ever stuck */
      const key = i + ":" + dir, now = performance.now();
      if (key !== edgeKey) { edgeKey = key; edgeSince = now; edgeAcc = 0; }
      if (!fresh && now - edgeSince > 320) { edgeAcc += Math.abs(dy); if (edgeAcc > 260) fresh = true; }
      if (!fresh) return;
      edgeKey = "";
      if (atEnd && i + 1 < F.length) jump(F[i + 1].top);
      else if (atStart && i > 0) jump(F[i - 1].end);
      return;
    }
    edgeKey = "";
    glideBy(dy, f.top, f.end);                                               // inside the fold: scroll as normal, up to its edges
  }

  /* something under the pointer that can really scroll further this way (a pop-up, a list) keeps its wheel */
  const ownsWheel = (el, dir) => {
    for (; el && el !== document.body && el.nodeType === 1; el = el.parentElement) {
      if (el.scrollHeight <= el.clientHeight + 4) continue;
      if (!/(auto|scroll)/.test(getComputedStyle(el).overflowY)) continue;
      if (dir > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 2 : el.scrollTop > 2) return true;
    }
    return false;
  };
  let lastWheel = 0, ema = 0;
  addEventListener("wheel", e => {
    if (e.defaultPrevented || e.ctrlKey || document.body.classList.contains("lock") || Math.abs(e.deltaX) > Math.abs(e.deltaY) || ownsWheel(e.target, Math.sign(e.deltaY))) return;
    e.preventDefault(); e.stopPropagation();                                 // folds.js owns the wheel on this page
    const dy = e.deltaMode === 1 ? e.deltaY * 34 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
    if (!dy) return;
    /* a new gesture: a pause of 180ms, or (on a trackpad, whose run-on never pauses) the deltas suddenly growing again */
    const now = performance.now(), abs = Math.abs(dy);
    const fresh = now - lastWheel > 180 || abs > ema * 1.7 + 4;
    ema = now - lastWheel > 180 ? abs : ema * 0.7 + abs * 0.3;
    lastWheel = now;
    if (blocked) { if (!fresh && now - blockedAt < 450) return; blocked = false; }   // the tail of the swipe that caused a jump does nothing for a moment, then scrolling simply carries on
    step(dy, fresh);
  }, { passive: false, capture: true });

  addEventListener("keydown", e => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || document.body.classList.contains("lock")) return;
    const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(t.tagName))) return;
    const vh = innerHeight;
    const map = { ArrowDown: 120, ArrowUp: -120, PageDown: vh * 0.85, PageUp: -vh * 0.85, " ": e.shiftKey ? -vh * 0.85 : vh * 0.85 };
    if (e.key === "Home") { e.preventDefault(); jump(0); return; }
    if (e.key === "End") { e.preventDefault(); jump(maxY()); return; }
    if (!(e.key in map)) return;
    e.preventDefault();
    blocked = false; step(map[e.key], !e.repeat);
  });
  window.SFFolds = { folds, jump };
})();
