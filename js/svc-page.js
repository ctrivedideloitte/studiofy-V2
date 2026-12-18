/* Services page: the play bar sits just under the site's menu and marks the play in view. */
(function () {
  var main = document.querySelector(".svc"); if (!main) return;
  var setTop = function () {
    var h = document.getElementById("hdr"), b = h ? h.querySelector(".bar") : null;
    var r = (b || h) && (b || h).getBoundingClientRect();
    main.style.setProperty("--svc-top", Math.round(r && r.bottom > 0 ? r.bottom + 10 : 16) + "px");
  };
  setTop(); addEventListener("resize", setTop); setTimeout(setTop, 600);

  var links = Array.prototype.slice.call(document.querySelectorAll(".service-nav a"));
  var list = document.querySelector(".service-nav ul");
  if (!("IntersectionObserver" in window) || !links.length) return;
  var byId = {};
  links.forEach(function (a) { byId[a.hash.slice(1)] = a; });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var a = byId[e.target.id]; if (!a) return;
      links.forEach(function (l) { l.removeAttribute("aria-current"); });
      a.setAttribute("aria-current", "true");
      if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: a.offsetLeft - 16, behavior: "smooth" });
    });
  }, { rootMargin: "-35% 0px -60% 0px" });
  document.querySelectorAll(".service").forEach(function (s) { io.observe(s); });
})();
