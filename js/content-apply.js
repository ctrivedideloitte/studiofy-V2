/* Applies the words edited at /admin to the page.
   js/content.js holds every piece of visible text as { t: the text in the code, v: the text to show }. This swaps each changed one in,
   on the page as it loads and on anything the page scripts draw later. It must load after content.js and before the page scripts.
   Preview: the editor opens the site with ?preview=1, and the unpublished draft saved in this browser is shown instead, with a banner. */
(function () {
  var C = window.SF_CONTENT, preview = false;
  try {
    if (/[?&]preview=0\b/.test(location.search)) sessionStorage.removeItem("sf_preview");
    if (/[?&]preview=1\b/.test(location.search)) sessionStorage.setItem("sf_preview", "1");
    if (sessionStorage.getItem("sf_preview") === "1") {
      var d = localStorage.getItem("sf_draft");
      if (d) { C = window.SF_CONTENT = JSON.parse(d); preview = true; }
    }
  } catch (e) {}
  if (!C) return;
  if (preview && C.data) window.SF = C.data;

  var norm = function (s) { return String(s).replace(/\s+/g, " ").trim(); };
  var page = (document.body && document.body.getAttribute("data-page")) || "";
  var map = new Map();
  var add = function (list) { (list || []).forEach(function (e) { if (e && e.v != null && e.v !== e.t) map.set(norm(e.t), e.v); }); };
  if (C.text) { add(C.text.shared); add(C.text.pages && C.text.pages[page]); }

  if (preview) {
    var bar = document.createElement("div");
    bar.setAttribute("style", "position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:2147483647;background:#0b0b0a;color:#f3f2ea;font:500 14px/1.2 Helvetica Neue,Arial,sans-serif;padding:12px 16px;border-radius:999px;box-shadow:0 10px 30px rgba(0,0,0,.35);display:flex;gap:14px;align-items:center");
    bar.innerHTML = '<span style="width:9px;height:9px;border-radius:50%;background:#c6f31e"></span><span>Preview · not published yet</span><a href="?preview=0" style="color:#c6f31e;text-decoration:none">Exit preview</a>';
    document.body.appendChild(bar);
  }
  if (!map.size) return;

  var fix = function (n) {
    var s = n.nodeValue; if (!s || s.length > 1200) return;
    var k = norm(s); if (!k) return;
    var v = map.get(k); if (v === undefined) return;
    n.nodeValue = s.match(/^\s*/)[0] + v + s.match(/\s*$/)[0];
  };
  var walk = function (root) {
    if (root.nodeType === 3) return fix(root);
    if (root.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA)$/.test(root.nodeName)) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) { var p = n.parentNode; if (p && /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName)) continue; fix(n); }
  };
  walk(document.body);
  new MutationObserver(function (ms) {
    for (var i = 0; i < ms.length; i++) { var a = ms[i].addedNodes; for (var j = 0; j < a.length; j++) walk(a[j]); }
  }).observe(document.body, { childList: true, subtree: true });
})();
