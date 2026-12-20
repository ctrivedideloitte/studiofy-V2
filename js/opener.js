/* Opener, after boc.studio (home page only).
   1. Lime screen. The word "experience" types itself in, letter by letter.
   2. It shrinks into the Experience Summit tag in the middle of the strip, and the strip's lines fill in either side of it.
   3. The screen closes down to the strip, over the showreel, and the strip starts to run.
   4. Scroll: the strip slides to the top and becomes the bar. Back at the top it slides back to the middle.
      Once the main header shows, the bar steps away.
   hero-photo.js calls SFOpener.intro(done) on the first visit of a session, SFOpener.skip() otherwise. */
(function () {
  const body = document.body;
  if (body.dataset.page !== "home") return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SF = window.SF || {}, summit = SF.summit || { city: "Hyderabad", when: "End of January" };
  const LOGO = "assets/logo-word-black.svg?v=1";

  const el = document.createElement("div");
  el.id = "opener"; el.setAttribute("aria-hidden", "true");
  const word = document.createElement("div"); word.className = "op-word";
  /* the Studiofy logo itself types in, letter by letter (after boc.studio): one copy of the logo per letter, each clipped to its letter */
  const CUTS = [0, 13, 24.75, 39.3, 54.2, 59.2, 74, 85.54, 100];
  word.innerHTML = CUTS.slice(1).map((c, i) => `<span style="clip-path:inset(-10% ${(100 - c).toFixed(2)}% -10% ${CUTS[i]}%)"><img src="assets/logo-word-black.svg?v=1" alt=""></span>`).join("");
  word.setAttribute("aria-label", "Studiofy");
  const track = document.createElement("div"); track.className = "op-track";
  const links = [["about.html", "About"], ["work.html", "Work"], ["service-catalogue.html", "Service catalogue"], ["skills.html", "Crafts"], ["news.html", "News & events"]];
  const bar = document.createElement("div"); bar.className = "op-bar";
  bar.innerHTML = `<a class="op-home" href="index.html" aria-label="Studiofy home"><img src="${LOGO}" alt="Studiofy"></a><nav aria-label="Main">${links.map(l => `<a href="${l[0]}">${l[1]}</a>`).join("")}</nav>`;
  el.append(word, track, bar);
  body.prepend(el);
  body.classList.add("has-opener");

  /* as in the Figma frame (14:27): the summit leads, set larger (20px bold over the city), then "One team. / One creative practice." with the second line bold.
     The summit is what sits dead centre once the word has shrunk into it. */
  /* the &more band: its mark, the summit name in spaced capitals, a rule, the dates and the city; then the team line */
  /* the strip repeats four parts in a fixed order: Studiofy, the team line, the &more summit tag, the studio in numbers */
  const roll = t => `<span class="op-roll"><span>${t}</span><span aria-hidden="true">${t}</span></span>`;
  const stat = re => { const r = ((window.SF && SF.stats) || []).find(x => re.test(x[1])); return r ? r[0] : ""; };
  const nStudios = stat(/studio/) || "7", nDesigners = stat(/designer/) || "247";
  const PARTS = [
    `<div class="op-col op-in op-logo op-sum op-sfl"><img class="op-amp op-sf" src="${LOGO}" alt="Studiofy" width="79" height="20"></div>`,
    `<div class="op-col op-in op-team"><span>${roll("One team.")}</span><b>${roll("One creative practice.")}</b></div>`,
    `<div class="op-col op-in op-sum op-am"><img class="op-amp" src="assets/andmore/logo-black.png" alt="&amp;more" width="21" height="30"><span class="op-sumt"><b>${roll("Experience Summit")}</b><span>${roll(`${summit.when} · ${summit.city}`)}</span></span></div>`,
    `<div class="op-col op-in op-team"><span>${roll(`${nStudios} studios.`)}</span><b>${roll(`${nDesigners} designers.`)}</b></div>`
  ];
  const unitHTML = () => `<div class="op-unit">${PARTS.join("")}</div>`;

  /* lay the line out: enough units to cover the screen, laid twice so it can loop */
  let introOn = false, groupW = 0, x = 0, speed = 0, running = false, last = 0, want = 78;
  function build() {
    track.innerHTML = unitHTML();
    const uw = track.scrollWidth || 900;
    const k = Math.max(3, Math.ceil(innerWidth / uw) + 2);
    track.innerHTML = unitHTML().repeat(k * 2);
    groupW = track.children[k].offsetLeft - track.children[0].offsetLeft;
    return k;
  }
  function centerOn(unitIndex) {                                      // put this unit's first line dead centre (the strip carries no wordmark)
    const logo = track.children[unitIndex].querySelector(".op-logo");
    const lx = logo.offsetLeft + logo.offsetWidth / 2;   // offsetLeft is already measured from the track
    x = innerWidth / 2 - lx;
    place();
    return logo;
  }
  function place() { if (x > 0) x -= groupW; if (x < -groupW) x += groupW; track.style.transform = `translate3d(${x}px,0,0)`; }
  function loop(t) {
    if (!running) return;
    if (el.classList.contains("gone") && !introOn) { last = 0; parked = true; return; }   // the strip has left the screen: stop moving it (saves the page work)
    const dt = last ? Math.min(64, t - last) : 16; last = t;
    speed += (want - speed) * 0.05;                                   // eases up to ~78px a second, or down to a stop on hover
    x -= speed * dt / 1000; place();
    requestAnimationFrame(loop);
  }
  let parked = false;
  function run() { if (reduce || running) return; running = true; last = 0; requestAnimationFrame(loop); }
  const wake = () => { if (parked && running && !el.classList.contains("gone")) { parked = false; last = 0; requestAnimationFrame(loop); } };

  function setMid() { el.style.setProperty("--op-mid", ((innerHeight - (innerWidth <= 860 ? 60 : 61)) / 2) + "px"); }

  /* the strip, at rest over the reel */
  function toStrip() {
    setMid();
    el.classList.add("strip");
    track.style.visibility = "visible";
    track.querySelectorAll(".op-in").forEach(n => n.classList.add("on"));
    word.remove();
    dispatchEvent(new Event("scroll"));                                  // the menu may come in now
  }

  /* scroll: middle <-> top bar; hands over to the main header */
  const hdr = () => document.getElementById("hdr"), noReel = !document.getElementById("intro");
  let lastKey = "";
  function onScroll() {
    if (!el.classList.contains("strip") || introOn) return;
    const h = hdr(), headerOn = h && !h.classList.contains("hide");
    const atTop = noReel || scrollY > 2;
    const gone = atTop && (!!headerOn || !noReel), key = `${atTop}|${gone}`;
    if (key === lastKey) return;                                        // nothing changed: leave the strip alone (no style work on every scroll)
    lastKey = key;
    el.classList.add("anim");
    el.classList.toggle("back", !atTop);
    el.classList.toggle("top", atTop);
    el.classList.toggle("gone", gone);   /* home: no bar over the folds, the strip just leaves */
    wake();
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", () => { setMid(); if (running || el.classList.contains("strip")) { const k = build(); centerOn(Math.floor(k / 2)); track.querySelectorAll(".op-in").forEach(n => n.classList.add("on")); } }, { passive: true });
  const watchHdr = () => { const h = hdr(); if (h) new MutationObserver(onScroll).observe(h, { attributes: true, attributeFilter: ["class"] }); else setTimeout(watchHdr, 200); };
  watchHdr();

  function skip() {
    const k = build(); centerOn(Math.floor(k / 2));
    toStrip(); run(); onScroll();
  }

  function intro(done) {
    introOn = true;
    const k = build(), center = centerOn(Math.floor(k / 2));
    const letters = [...word.children];
    const at = (ms, fn) => setTimeout(fn, ms);
    /* 1. the logo types in, one letter after another */
    letters.forEach((im, i) => at(300 + i * 95, () => im.classList.add("on")));
    /* 2. shrink into the summit tag */
    at(1500, () => {
      /* 2. the big logo shrinks onto the small Studiofy logo in the middle of the strip, and becomes it */
      const tg = center.querySelector("img"), tr = tg.getBoundingClientRect(), wr = word.getBoundingClientRect();
      const sc = tr.width / wr.width, dx = tr.left + tr.width / 2 - (wr.left + wr.width / 2), dy = tr.top + tr.height / 2 - (wr.top + wr.height / 2);
      word.classList.add("shrink");
      word.style.transition = "transform 650ms cubic-bezier(0.76,0,0.24,1)";
      word.style.transform = `translate(calc(-50% + ${dx.toFixed(1)}px), calc(-50% + ${dy.toFixed(1)}px)) scale(${sc.toFixed(4)})`;
    });
    /* 3. the line fills in, outward from the summit tag */
    at(2150, () => {
      track.style.visibility = "visible";
      center.classList.add("on"); center.style.animationDuration = "1ms";
      word.style.visibility = "hidden";
      const cx = innerWidth / 2;
      track.querySelectorAll(".op-in").forEach(n => {
        if (n === center) return;
        const r = n.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - cx);
        if (r.right < -50 || r.left > innerWidth + 50) { n.classList.add("on"); n.style.animationDuration = "1ms"; return; }
        setTimeout(() => n.classList.add("on"), (d / (innerWidth / 2)) * 450);
      });
    });
    /* 4. close down to the strip over the reel, and start running */
    at(2850, () => {
      setMid();
      el.style.height = el.offsetHeight + "px";
      el.getBoundingClientRect();
      el.classList.add("closing");
      el.style.height = (innerWidth <= 860 ? 60 : 61) + "px";
      el.style.transform = `translateY(${(innerHeight - (innerWidth <= 860 ? 60 : 61)) / 2}px)`;
      run();
    });
    at(3650, () => {
      el.classList.remove("closing"); el.style.height = ""; el.style.transform = "";
      toStrip(); introOn = false;
      done && done();
      onScroll();
    });
  }

  window.SFOpener = { intro, skip };
})();
