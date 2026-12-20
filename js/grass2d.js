/* 20 Dec: the top edge of the green footer box is grass, and the tennis balls sit in it.
   Every blade is a small spring: a ball resting on it presses it flat and to the side, a rolling ball (or the pointer) brushes it,
   and when the weight goes it swings back up and settles. A slow breeze keeps it alive. Drawn on one small canvas above the balls. */
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function start(panel) {
    const cv = document.createElement("canvas"); cv.className = "foot-grass"; cv.setAttribute("aria-hidden", "true"); panel.appendChild(cv);
    const ctx = cv.getContext("2d"), TOP = 46, DIP = 12, COLS = ["#b7e81b", "#a3d818", "#8cc414", "#76ad11", "#c6f31e"];
    let W = 0, dpr = 1, blades = [], vis = false, raf = 0, last = 0;
    const ptr = { x: -999, y: -999, vx: 0 };
    function size() {
      dpr = Math.min(2, devicePixelRatio || 1); W = panel.clientWidth;
      cv.width = Math.round(W * dpr); cv.height = Math.round((TOP + DIP) * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const pad = 22; blades = [];
      for (let x = pad; x < W - pad; x += 2.2 + Math.random() * 2.6) {
        const edge = Math.min(1, Math.min(x - pad, W - pad - x) / 40);   // shorter into the rounded corners
        blades.push({ x, h: (12 + Math.random() * 26) * (0.45 + 0.55 * edge), w: 2.2 + Math.random() * 2.4, lean: (Math.random() - 0.5) * 0.5, a: 0, v: 0, c: COLS[Math.floor(Math.random() * COLS.length)], ph: Math.random() * 6.28, k: 60 + Math.random() * 50, side: Math.random() < 0.5 ? -1 : 1 });
      }
    }
    function step(dt, now) {
      const r = cv.getBoundingClientRect(), ground = r.top + TOP, balls = (window.__sfBalls ? window.__sfBalls() : []).filter(b => b.mode !== "hidden" && b.y + b.r > ground - 44);
      const px = ptr.x - r.left, pNear = ptr.y > r.top - 30 && ptr.y < r.bottom + 10;
      for (const b of blades) {
        let target = b.lean + Math.sin(now / 1700 + b.x * 0.012 + b.ph) * 0.07;   // rest pose + breeze
        for (const ball of balls) {
          const dx = b.x - (ball.x - r.left), ad = Math.abs(dx), gap = ground - (ball.y + ball.r);   // gap: how far the ball's underside is above the ground
          if (ad > ball.r || gap > b.h) continue;
          const under = Math.sqrt(1 - (ad / ball.r) * (ad / ball.r));                                  // 1 right under the ball, 0 at its edge
          const clear = gap + ball.r * (1 - under);                                                     // room the blade has under the ball's curve, here
          if (clear >= b.h) continue;
          const press = 1 - Math.max(0, clear) / b.h;                                                   // 0 untouched .. 1 pressed flat
          const dir = ad < 3 ? b.side : Math.sign(dx);
          target += dir * press * 1.45 + (ball.vx || 0) * 0.0009 * press;                               // pushed out from under the ball, and brushed along by its roll
        }
        if (pNear) { const d = b.x - px, q = Math.abs(d); if (q < 46) target += (1 - q / 46) * (Math.sign(d) * 0.5 + ptr.vx * 0.012); }
        target = Math.max(-1.5, Math.min(1.5, target));
        b.v += ((target - b.a) * b.k - b.v * 9) * dt; b.a += b.v * dt;                                  // a damped spring: it overshoots a touch and settles
      }
      ptr.vx *= 0.85;
    }
    function draw() {
      ctx.clearRect(0, 0, W, TOP + DIP);
      for (const b of blades) {
        const s = Math.sin(b.a), c = Math.cos(b.a), tx = b.x + s * b.h, ty = TOP - c * b.h, mx = b.x + s * b.h * 0.28, my = TOP - b.h * 0.55;
        ctx.fillStyle = b.c; ctx.beginPath(); ctx.moveTo(b.x - b.w / 2, TOP + 1);
        ctx.quadraticCurveTo(mx - b.w * 0.4, my, tx, ty); ctx.quadraticCurveTo(mx + b.w * 0.4, my, b.x + b.w / 2, TOP + 1); ctx.fill();
      }
    }
    function loop(now) { raf = 0; if (!vis) return; const dt = Math.min(0.033, (now - last) / 1000 || 0.016); last = now; step(dt / 2, now); step(dt / 2, now); draw(); raf = requestAnimationFrame(loop); }
    size();
    if (reduce) { draw(); return; }
    new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }, { rootMargin: "120px 0px" }).observe(cv);
    addEventListener("resize", size);
    addEventListener("pointermove", e => { ptr.vx = e.movementX; ptr.x = e.clientX; ptr.y = e.clientY; }, { passive: true });
  }
  const wait = () => { const p = document.querySelector(".footer-panel"); if (p) start(p); else setTimeout(wait, 200); };
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", wait); else wait();
})();
