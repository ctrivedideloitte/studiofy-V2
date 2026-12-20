/* Studiofy: soft background music, made live in the browser (no audio file, nothing to license).
   A slow bed of warm chords (C major 9, A minor 9, F major 9, G sus) that overlap and melt into each other, a little reverb, and now and then a single soft bell
   on a pentatonic note, so it never repeats exactly. It starts on the visitor's first click, tap or key (browsers do not allow sound before that),
   fades in gently, and sits behind everything. The button at the top left mutes it, and the choice is remembered. It dips away while the showreel is open
   and pauses when the tab is in the background. */
(function () {
  if (window.__sfAmbient) return; window.__sfAmbient = true;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  const KEY = "sf_sound", LEVEL = 0.16;                         // the music is a quiet bed now; the interface sounds sit on top of it
  let want = true; try { want = localStorage.getItem(KEY) !== "0"; } catch (e) {}      // on unless the visitor turned it off
  let ctx = null, master = null, bus = null, started = false, duck = false, timers = [];

  /* ---------- the button ---------- */
  const css = document.createElement("style");
  css.textContent = `.snd{position:fixed;z-index:101;left:var(--gutter,24px);top:20px;height:44px;padding:0 16px 0 14px;display:inline-flex;align-items:center;gap:10px;border-radius:99px;color:#fff;background:rgba(11,11,10,.8);box-shadow:inset 0 0 0 1px rgba(255,255,255,.2);font:600 .82rem var(--font,system-ui,sans-serif);letter-spacing:.01em;cursor:pointer;transition:background .25s,color .25s,box-shadow .25s,transform .4s cubic-bezier(.2,.8,.2,1),opacity .4s}
.snd:hover{background:var(--lime,#c6f31e);color:#0b0b0a;box-shadow:none}.snd:active{transform:scale(.96)}
.snd i{display:flex;align-items:flex-end;gap:2.5px;width:16px;height:14px}.snd i b{flex:1;height:100%;background:currentColor;border-radius:2px;transform-origin:50% 100%;transform:scaleY(.2);transition:transform .4s}
.snd.on i b{transform:scaleY(.55)}.snd.on i b:nth-child(2){transform:scaleY(.95)}.snd.on i b:nth-child(3){transform:scaleY(.7)}.snd.on i b:nth-child(4){transform:scaleY(.4)}
.snd.pulse i b,.snd.on:hover i b{animation:sndb 1.3s ease-in-out infinite}.snd.pulse i b:nth-child(2),.snd.on:hover i b:nth-child(2){animation-delay:-.45s}.snd.pulse i b:nth-child(3),.snd.on:hover i b:nth-child(3){animation-delay:-.9s}.snd.pulse i b:nth-child(4),.snd.on:hover i b:nth-child(4){animation-delay:-.2s}
.snd.off i b{transform:scaleY(.2)}
@keyframes sndb{0%,100%{transform:scaleY(.25)}50%{transform:scaleY(1)}}
.snd.hush{opacity:0;pointer-events:none;transform:translateY(-8px)}
@media (max-width:860px){.snd{top:auto;bottom:14px;left:14px;height:46px;padding:0 15px}.snd span{display:none}.snd.hush{transform:translateY(8px)}}
@media (prefers-reduced-motion:reduce){.snd i b{animation:none!important}}`;
  document.head.appendChild(css);
  const btn = document.createElement("button");
  btn.type = "button"; btn.className = "snd"; btn.innerHTML = `<i aria-hidden="true"><b></b><b></b><b></b><b></b></i><span></span>`;
  const label = btn.querySelector("span");
  document.body.appendChild(btn);
  /* 21 Dec menu: on desktop the sound bars sit at the right end of the menu pill (the header is written by js/app.js, which may run after this) */
  if (matchMedia("(min-width: 861px)").matches) { let n = 0; const dock = () => { const bar = document.querySelector(".header .bar"); if (bar) { bar.appendChild(btn); btn.classList.add("in-bar"); } else if (++n < 60) setTimeout(dock, 100); }; dock(); }
  function paint() { btn.classList.toggle("on", want); btn.classList.toggle("off", !want); btn.setAttribute("aria-pressed", String(want)); btn.setAttribute("aria-label", want ? "Background music is on. Turn it off" : "Background music is off. Turn it on"); label.textContent = want ? "Sound on" : "Sound off"; }
  let pulseT = 0;
  const pulse = () => { btn.classList.add("pulse"); clearTimeout(pulseT); pulseT = setTimeout(() => btn.classList.remove("pulse"), 4000); };
  paint(); if (want) pulse();

  /* ---------- the music ---------- */
  const note = (n) => 440 * Math.pow(2, (n - 69) / 12);                      // MIDI number to Hz
  const CHORDS = [[48, 55, 59, 62, 64, 67], [45, 52, 55, 59, 62, 64], [41, 48, 52, 57, 60, 64], [43, 50, 53, 57, 60, 62]];   // Cmaj9, Am9, Fmaj9, G sus
  const BELLS = [72, 74, 76, 79, 81, 84, 86];                                  // C D E G A C D, which sits happily over all four chords
  const CHORD_LEN = 14;                                                         // seconds per chord; each rings on for a while under the next

  function impulse(c, secs, decay) {
    const n = Math.floor(c.sampleRate * secs), b = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay); }
    return b;
  }
  function build() {
    try { ctx = new AC({ latencyHint: "playback", sampleRate: 24000 }); } catch (e) { ctx = new AC(); }       // light on the processor: the pad is soft, it needs no more than this
    master = ctx.createGain(); master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -24; comp.ratio.value = 3;
    master.connect(comp); comp.connect(ctx.destination);
    const dry = ctx.createGain(); dry.gain.value = 0.55; dry.connect(master);
    const verb = ctx.createConvolver(); verb.buffer = impulse(ctx, 2.4, 3.2);                           // a short tail: the reverb is the costliest part of the sound
    const wet = ctx.createGain(); wet.gain.value = 0.5; verb.connect(wet); wet.connect(master);
    bus = ctx.createGain(); bus.connect(dry); bus.connect(verb);
    /* the warmth: everything passes a low filter that slowly opens and closes */
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1100; lp.Q.value = 0.4; lp.connect(bus);
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.045; lg.gain.value = 420; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
    ctx._pad = lp;
  }
  function chord(i, t0) {
    const all = CHORDS[i % CHORDS.length], notes = [all[0], all[2], all[3], all[5]];   // four voices a chord, two oscillators each
    notes.forEach((m, k) => {
      [["sine", 0], ["sine", 7]].forEach(([type, cents]) => {
        const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = note(m); o.detune.value = cents + (Math.random() - 0.5) * 4;
        const peak = 0.04 * (k === 0 ? 1.3 : 1), a = 5 + Math.random() * 2, r = 8;
        g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(peak, t0 + a); g.gain.setValueAtTime(peak, t0 + CHORD_LEN - 1); g.gain.linearRampToValueAtTime(0.0001, t0 + CHORD_LEN + r);
        o.connect(g); g.connect(ctx._pad); o.start(t0); o.stop(t0 + CHORD_LEN + r + 0.2);
      });
    });
  }
  function bell(t0, m) {
    const f = note(m), g = ctx.createGain(), pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.05, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 4.2);
    [[1, 1], [2.01, 0.18], [3.99, 0.06]].forEach(([mul, amp]) => { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = "sine"; o.frequency.value = f * mul; og.gain.value = amp; o.connect(og); og.connect(g); o.start(t0); o.stop(t0 + 4.4); });
    if (pan) { pan.pan.value = Math.random() * 1.2 - 0.6; g.connect(pan); pan.connect(bus); } else g.connect(bus);
  }
  let ci = 0, nextChord = 0, nextBell = 0;
  function schedule() {                                                         // looks a few seconds ahead, so the music carries on smoothly
    if (!ctx || ctx.state !== "running") return;
    const now = ctx.currentTime;
    if (!nextChord) { nextChord = now + 0.2; nextBell = now + 7; }
    while (nextChord < now + 6) { chord(ci++, nextChord); nextChord += CHORD_LEN; }
    while (nextBell < now + 6) { bell(nextBell, BELLS[Math.floor(Math.random() * BELLS.length)]); nextBell += 4 + Math.random() * 5; }
  }
  function level() {
    if (!ctx || !master) return;
    const v = want && !duck && !document.hidden ? LEVEL : 0, t = ctx.currentTime;
    if (v && ctx.state === "suspended") ctx.resume().then(() => { schedule(); level(); });
    master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(v, t + (v ? 3.2 : 1.2));
    if (!v) { clearTimeout(level._t); level._t = setTimeout(() => { if (ctx.state === "running" && !(want && !duck && !document.hidden)) ctx.suspend(); }, 1500); }   // faded out: stop the processing
  }
  function start() {
    if (started) { if (ctx && ctx.state === "suspended" && want) ctx.resume().then(() => { schedule(); level(); }); else level(); return; }
    started = true; try { build(); } catch (e) { return; }
    const go = () => { schedule(); level(); timers.push(setInterval(schedule, 1500)); };
    ctx.state === "running" ? go() : ctx.resume().then(go).catch(() => { started = false; });
  }

  /* ---------- small sounds for the interface (used by the numbers section) ----------
     Each time a new statistic comes up, one soft, short note, like a thumb piano, rings through the same reverb as the music. The notes climb a calm pentatonic scale,
     one step per statistic, so scrolling down feels like going somewhere; the closing "1 connected studio" is a gentle chord with a breath of air under it.
     Everything is quiet and shares the on/off button, so a muted visitor hears nothing. */
  const SCALE = [60, 62, 64, 67, 69, 72, 74, 76];                              // C D E G A C D E
  let lastBlip = 0;
  const ready = () => ctx && ctx.state === "running" && want && !duck && !document.hidden;
  function tone(m, t0, vol, dur) {
    const f = note(m), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = 3200; lp.Q.value = 0.3;
    g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    [[1, 1], [4.0, 0.12], [9.2, 0.03]].forEach(([mul, amp]) => { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = "sine"; o.frequency.value = f * mul; og.gain.value = amp; o.connect(og); og.connect(g); o.start(t0); o.stop(t0 + dur + 0.1); });
    g.connect(lp); lp.connect(bus);
  }
  /* a short filtered breath of noise: the sound of a card turning */
  function whoosh(t0, vol, f0, f1, len) {
    const n = Math.floor(ctx.sampleRate * len), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let k = 0; k < n; k++) d[k] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf;
    const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 1.4; bp.frequency.setValueAtTime(f0, t0); bp.frequency.exponentialRampToValueAtTime(f1, t0 + len);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + len * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
    src.connect(bp); bp.connect(g); g.connect(master); src.start(t0); src.stop(t0 + len);
  }
  let lastUi = 0;
  window.sfSound = {
    flip() { if (!ready()) return; const now = ctx.currentTime; if (now - lastUi < 0.12) return; lastUi = now; whoosh(now, 0.5, 500, 2600, 0.22); tone(79, now + 0.16, 0.1, 0.5); },     // a card turns: a quick swish, then a small click of a note
    pop(i) { if (!ready()) return; const now = ctx.currentTime; if (now - lastUi < 0.05) return; lastUi = now; tone(SCALE[(i || 0) % SCALE.length] + 12, now + 0.01, 0.16, 0.6); },          // a tile lands
    stat(i, last) {                                                              // i: which statistic has come up; last: it is the closing "1 connected studio"
      if (!ready()) return;
      const now = ctx.currentTime; if (now - lastBlip < 0.09) return; lastBlip = now;
      if (!last) { tone(SCALE[Math.max(0, Math.min(SCALE.length - 1, i))], now + 0.01, 0.22, 1.1); return; }
      [60, 64, 67, 72].forEach((m, k) => tone(m, now + 0.02 + k * 0.07, 0.14, 2.2));
      const len = 1.1, n = Math.floor(ctx.sampleRate * len), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
      for (let k = 0; k < n; k++) d[k] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource(); src.buffer = buf;
      const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 0.9; bp.frequency.setValueAtTime(380, now); bp.frequency.exponentialRampToValueAtTime(1500, now + len);
      const ng = ctx.createGain(); ng.gain.setValueAtTime(0.0001, now); ng.gain.linearRampToValueAtTime(0.022, now + 0.4); ng.gain.exponentialRampToValueAtTime(0.0001, now + len);
      src.connect(bp); bp.connect(ng); ng.connect(bus); src.start(now); src.stop(now + len);
    }
  };

  /* ---------- when it plays ---------- */
  const first = () => { removeEventListener("pointerdown", first, true); removeEventListener("keydown", first, true); removeEventListener("touchend", first, true); if (want) start(); };
  addEventListener("pointerdown", first, true); addEventListener("keydown", first, true); addEventListener("touchend", first, true);
  btn.addEventListener("click", e => {
    e.stopPropagation(); want = !want; try { localStorage.setItem(KEY, want ? "1" : "0"); } catch (er) {}
    paint(); if (want) { pulse(); start(); } else level();
  });
  document.addEventListener("visibilitychange", () => { if (!ctx) return; if (document.hidden) { level(); setTimeout(() => { if (document.hidden && ctx.state === "running") ctx.suspend(); }, 1400); } else if (want) { ctx.resume().then(() => { schedule(); level(); }); } });
  /* the showreel has its own sound: the music steps aside while it is open, and the button tucks away */
  setInterval(() => {
    const hide = !!document.querySelector(".reel-modal.open");
    btn.classList.toggle("hush", hide);
    if (hide !== duck) { duck = hide; level(); }
  }, 400);
})();
