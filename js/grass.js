/* 20 Dec (2): realistic grass along the top of the green footer box, where the tennis balls sit.
   Drawn with WebGL2, no library and no textures: thousands of instanced blades, each a tapered, curved strip (7 segments) in four rows
   of depth. Colour runs from darker roots through lush green to lighter, drier tips, with shade at the base, a soft centre vein and
   light coming through the blade. Wind is layered in the vertex shader (slow gusts travelling across + each blade's own flutter).
   Physics stays on the CPU: every blade is a damped spring that a resting ball presses flat, a rolling ball or the pointer brushes,
   and that swings back up when the weight goes. No WebGL2: the simpler canvas grass (js/grass2d.js) is used instead. */
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fallback = () => { const s = document.createElement("script"); s.src = "js/grass2d.js?v=2"; document.head.appendChild(s); };
  function start(panel) {
    const cv = document.createElement("canvas"); cv.className = "foot-grass"; cv.setAttribute("aria-hidden", "true");
    const gl = cv.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) return fallback();
    panel.appendChild(cv);
    const TOP = 78, DIP = 10, SEG = 7;
    const vs = `#version 300 es
      in vec2 aV;                 // x: side (-1 / 1), y: t along the blade (0 root .. 1 tip)
      in vec4 aA;                 // x, height, width, lean
      in vec4 aB;                 // phase, random, layer (0 back .. 1 front), face
      in float aBend;             // from the springs (balls, pointer)
      uniform vec2 uRes; uniform float uT, uGround;
      out float vT, vSide, vRand, vLayer, vFace, vTilt;
      void main() {
        float x = aA.x, h = aA.y, w = aA.z, t = aV.y;
        float gust = 0.5 + 0.5 * sin(x * 0.0042 - uT * 0.9) * sin(x * 0.0013 + uT * 0.31);          // slow waves travelling across
        float wind = 0.05 + (0.05 + 0.16 * gust) * sin(uT * 2.1 + aB.x + x * 0.018) + 0.03 * sin(uT * 5.3 + aB.x * 3.0);
        float a = clamp(aA.w + aBend + wind * (0.6 + 0.4 * aB.y), -1.62, 1.62);
        if (abs(a) < 0.002) a = 0.002;
        float cx = h * (1.0 - cos(a * t)) / a, cy = h * sin(a * t) / a;                             // a blade bent on an even curve, root fixed
        vec2 n = vec2(cos(a * t), sin(a * t));
        float taper = 1.0 - pow(t, 1.7);
        float gy = uGround + 4.0;                                                    // back rows stand a little higher up
        vec2 p = vec2(x + cx, gy - cy) + n * aV.x * w * 0.5 * taper;
        gl_Position = vec4(p.x / uRes.x * 2.0 - 1.0, 1.0 - p.y / uRes.y * 2.0, 0.0, 1.0);
        vT = t; vSide = aV.x; vRand = aB.y; vLayer = aB.z; vFace = aB.w; vTilt = a * t;
      }`;
    const fs = `#version 300 es
      precision mediump float;
      in float vT, vSide, vRand, vLayer, vFace, vTilt; out vec4 o;
      void main() {
        /* 20 Dec (3): the grass grows out of the footer itself: its roots are exactly the footer lime (#c6f31e), no soil, no dark line */
        vec3 root = vec3(0.776, 0.953, 0.118), mid = mix(vec3(0.60, 0.80, 0.07), vec3(0.72, 0.91, 0.10), vRand), tip = mix(vec3(0.80, 0.96, 0.22), vec3(0.88, 0.98, 0.40), vFace * vFace);
        vec3 c = mix(root, mid, smoothstep(0.08, 0.55, vT)); c = mix(c, tip, smoothstep(0.55, 1.0, vT));
        float body = smoothstep(0.1, 0.5, vT);                                   // the shading below fades out to nothing at the root
        c *= 1.0 - 0.12 * (1.0 - abs(vSide)) * body;                                   // the centre vein
        c *= mix(1.0, 0.88 + 0.18 * vFace + 0.08 * sin(vTilt * 1.4 + vFace * 6.0), body);       // each blade faces the light a little differently, more so as it bends
        c += vec3(0.06, 0.05, 0.02) * smoothstep(0.35, 1.0, vT) * (0.4 + 0.6 * vRand);   // light coming through the thin upper blade
        c *= mix(1.0, mix(0.84, 1.0, vLayer), body);                                            // rows further back sit in shade
        o = vec4(c, 1.0);
      }`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    let prog;
    try { prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("link"); }
    catch (e) { cv.remove(); return fallback(); }
    gl.useProgram(prog);
    const loc = n => gl.getAttribLocation(prog, n), uRes = gl.getUniformLocation(prog, "uRes"), uT = gl.getUniformLocation(prog, "uT"), uGround = gl.getUniformLocation(prog, "uGround");
    /* one blade: a strip of SEG segments */
    const strip = []; for (let i = 0; i <= SEG; i++) { const t = i / SEG; strip.push(-1, t, 1, t); }
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const bufV = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bufV); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(strip), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(loc("aV")); gl.vertexAttribPointer(loc("aV"), 2, gl.FLOAT, false, 0, 0);
    const bufI = gl.createBuffer(), bufBend = gl.createBuffer();
    let W = 0, dpr = 1, N = 0, blades = [], bend = new Float32Array(0), vis = false, raf = 0, last = 0;
    const ptr = { x: -999, y: -999, vx: 0 };
    function size() {
      dpr = Math.min(2, devicePixelRatio || 1); W = panel.clientWidth;
      cv.width = Math.round(W * dpr); cv.height = Math.round((TOP + DIP) * dpr); gl.viewport(0, 0, cv.width, cv.height);
      const pad = 20, per = innerWidth < 700 ? 1.3 : 2.4; blades = [];
      for (let l = 0; l < 4; l++) for (let x = pad; x < W - pad; x += (1 / per) * 4 * (0.5 + Math.random())) {
        const edge = Math.min(1, Math.min(x - pad, W - pad - x) / 46), layer = l / 3;
        blades.push({ x, h: (10 + Math.random() * 12) * (0.4 + 0.6 * edge) * (1.1 - 0.2 * layer), w: 2.6 + Math.random() * 2.6, lean: (Math.random() - 0.5) * 0.55, ph: Math.random() * 6.28, rnd: Math.random(), layer, face: Math.random(), a: 0, v: 0, k: 55 + Math.random() * 55, side: Math.random() < 0.5 ? -1 : 1 });
      }
      N = blades.length; const inst = new Float32Array(N * 8); bend = new Float32Array(N);
      blades.forEach((b, i) => inst.set([b.x, b.h, b.w, b.lean, b.ph, b.rnd, b.layer, b.face], i * 8));
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufI); gl.bufferData(gl.ARRAY_BUFFER, inst, gl.STATIC_DRAW);
      [["aA", 0], ["aB", 16]].forEach(([n, off]) => { const L = loc(n); gl.enableVertexAttribArray(L); gl.vertexAttribPointer(L, 4, gl.FLOAT, false, 32, off); gl.vertexAttribDivisor(L, 1); });
      gl.bindBuffer(gl.ARRAY_BUFFER, bufBend); gl.bufferData(gl.ARRAY_BUFFER, bend, gl.DYNAMIC_DRAW);
      const L = loc("aBend"); gl.enableVertexAttribArray(L); gl.vertexAttribPointer(L, 1, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(L, 1);
      gl.uniform2f(uRes, W, TOP + DIP); gl.uniform1f(uGround, TOP);
    }
    function step(dt) {
      const r = cv.getBoundingClientRect(), ground = r.top + TOP, balls = (window.__sfBalls ? window.__sfBalls() : []).filter(b => b.mode !== "hidden" && b.y + b.r > ground - 50);
      const px = ptr.x - r.left, pNear = ptr.y > r.top + 30 && ptr.y < r.bottom + 24;
      for (let i = 0; i < N; i++) {
        const b = blades[i]; let target = 0;
        for (const ball of balls) {
          const dx = b.x - (ball.x - r.left), ad = Math.abs(dx); if (ad > ball.r) continue;
          const gap = ground - (ball.y + ball.r), under = Math.sqrt(1 - (ad / ball.r) * (ad / ball.r)), clear = gap + ball.r * (1 - under);   // room under the ball's curve, here
          if (clear >= b.h) continue;
          const press = 1 - Math.max(0, clear) / b.h, dir = ad < 3 ? b.side : Math.sign(dx);
          target += dir * press * 1.5 + (ball.vx || 0) * 0.0009 * press;       // pressed out from under the ball, brushed along by its roll
        }
        if (pNear) { const d = b.x - px, q = Math.abs(d); if (q < 90) { const f = 1 - q / 90; target += f * f * (Math.sign(d) * 0.35 + Math.max(-1.1, Math.min(1.1, ptr.vx * 0.05))); } }   // a hand passing over: the blades lie over the way it moves, and part around it
        b.v += ((target - b.a) * b.k - b.v * 8.5) * dt; b.a += b.v * dt;         // a damped spring: swings back, overshoots a touch, settles
        bend[i] = b.a;
      }
      ptr.vx *= 0.9;
    }
    function draw(now) {
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, bufBend); gl.bufferSubData(gl.ARRAY_BUFFER, 0, bend);
      gl.uniform1f(uT, reduce ? 0 : now / 1000);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (SEG + 1) * 2, N);
    }
    function loop(now) { raf = 0; if (!vis) return; const dt = Math.min(0.033, (now - last) / 1000 || 0.016); last = now; step(dt / 2); step(dt / 2); draw(now); raf = requestAnimationFrame(loop); }
    size(); draw(0);
    if (reduce) return;
    new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }, { rootMargin: "120px 0px" }).observe(cv);
    let rz = 0; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { size(); draw(performance.now()); }, 120); });
    addEventListener("pointermove", e => { ptr.vx = e.movementX; ptr.x = e.clientX; ptr.y = e.clientY; }, { passive: true });
  }
  const wait = () => { const p = document.querySelector(".footer-panel"); if (p) start(p); else setTimeout(wait, 200); };
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", wait); else wait();
})();
