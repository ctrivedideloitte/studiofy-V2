#!/usr/bin/env node
/* Content scan. Run it after the HTML or JS of the site changes:   node cms/scan.js
   It reads every page and the page scripts, finds every piece of visible text, and adds what is new to js/content.js
   (the file the /admin editor writes). Edits already made in the editor are kept. Text that no longer exists on the site
   is marked "gone" and hidden in the editor. Structured content (studios, cases, news, team…) is not touched. */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const PAGES = [
  ['index.html', 'home'], ['about.html', 'about'], ['work.html', 'work'], ['case.html', 'case'], ['service-catalogue.html', 'service'], ['services.html', 'services'],
  ['skills.html', 'skills'], ['news.html', 'news'], ['article.html', 'article'], ['event.html', 'event']
];
/* page scripts whose built-in words are shown on screen (data files are handled as structured content, not here) */
const SCRIPTS = ['app.js', 'opener.js', 'pillars.js', 'teamwall.js', 'services.js', 'wave1.js', 'wave2.js', 'wave4.js', 'wave5.js', 'catalogue.js', 'catalogue-folds.js', 'catalogue-projects.js', 'fold-figma.js', 'folds.js', 'andmore.js', 'film.js', 'about.js', 'skills.js'];
const DATA_SCRIPTS = ['about.js', 'skills.js'];   // their sentences are structured content; only their template labels are scanned
const CONTENT = path.join(ROOT, 'js', 'content.js');

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rarr: '→', larr: '←', mdash: '—', ndash: '–', middot: '·', hellip: '…', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', times: '×', copy: '©' };
const decode = s => s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1)) : (ENT[e.toLowerCase()] ?? m));
const norm = s => decode(s).replace(/\s+/g, ' ').trim();
const worth = t => /[A-Za-z]/.test(t) || /\d/.test(t) && t.length > 1;

function scanHTML(html) {
  html = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|svg|noscript|template)\b[\s\S]*?<\/\1>/gi, '');
  const b = html.search(/<body\b/i); if (b > 0) html = html.slice(b);
  const out = [], stack = [], VOID = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/i;
  let block = 0, lastHead = '';
  const re = /<\/?([a-zA-Z][\w-]*)([^>]*)>|([^<]+)/g; let m;
  while ((m = re.exec(html))) {
    if (m[3] !== undefined) {
      const t = norm(m[3]); if (!t || !worth(t)) continue;
      const top = stack[stack.length - 1] || { tag: 'body', blk: 0 };
      const sect = [...stack].reverse().find(e => e.id || /^(section|header|footer|aside|nav|dialog)$/.test(e.tag));
      if (/^h[1-6]$/.test(top.tag) || stack.some(e => /^h[1-6]$/.test(e.tag))) lastHead = t;
      out.push({ t, tag: top.tag, blk: (stack.slice().reverse().find(e => /^(h[1-6]|p|li|a|button|dt|dd|figcaption|blockquote|label|td|th|summary|div|span)$/.test(e.tag)) || top).blk, sect: sect ? (sect.id || sect.cls || sect.tag) : '', near: lastHead });
      continue;
    }
    const tag = m[1].toLowerCase(), close = m[0][1] === '/';
    if (close) { for (let i = stack.length - 1; i >= 0; i--) if (stack[i].tag === tag) { stack.length = i; break; } continue; }
    if (VOID.test(tag) || /\/\s*$/.test(m[2])) continue;
    const id = (m[2].match(/\bid="([^"]*)"/) || [])[1] || '', cls = ((m[2].match(/\bclass="([^"]*)"/) || [])[1] || '').split(/\s+/)[0];
    stack.push({ tag, id, cls, blk: ++block });
  }
  return out;
}
const CODEY = /&&|\|\||'|\b(innerWidth|innerHeight|scrollY|scrollTop|clientHeight)\b|\b[a-z]\.[a-z]|^\s*[a-z]+[A-Z]\w*\s*$|\.(mp4|jpe?g|png|svg|html|css|js)\b|^[-\d\s.*+]+$/;
function scanJS(js, sentences) {
  js = js.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const out = [];
  // text between tags in the scripts' HTML templates
  for (const m of js.matchAll(/>([^<>`]{1,300})</g)) {
    const raw = m[1]; if (/\$\{|[=;{}|]|=>|\(|\)/.test(raw)) continue;
    const t = norm(raw); if (t && /[A-Za-z]{2}/.test(t) && !CODEY.test(t)) out.push(t);
  }
  // sentences the scripts write in with textContent (hints, captions)
  if (sentences) for (const m of js.matchAll(/"([A-Z][^"<>`${}\\]{6,200}[.!?…])"/g)) { if ((m[1].match(/ /g) || []).length >= 2) out.push(norm(m[1])); }
  return out;
}

const MARK = 'window.SF_CONTENT = ';
const parseContent = s => { const a = s.indexOf(MARK); return JSON.parse(s.slice(a + MARK.length).trim().replace(/;\s*$/, '')); };
function load() {
  return parseContent(fs.readFileSync(CONTENT, 'utf8'));
}
function save(c) {
  fs.writeFileSync(CONTENT, '/* Studiofy content. Written by the editor at /admin (and by cms/scan.js). Every page reads its words from here.\n   Hand edits are fine: what follows the equals sign must stay valid JSON. */\nwindow.SF_CONTENT = ' + JSON.stringify(c, null, 1) + ';\n');
}
function merge(old, found, extra) {
  const byT = new Map((old || []).map(e => [e.t, e])), out = [], seen = new Set();
  found.forEach(f => { if (seen.has(f.t)) return; seen.add(f.t); const o = byT.get(f.t); out.push(Object.assign({ t: f.t, v: o ? o.v : f.t }, extra(f))); });
  (old || []).forEach(o => { if (!seen.has(o.t) && o.v !== o.t) out.push(Object.assign({}, o, { gone: true })); });   // keep edited text that vanished, flagged
  return out;
}

if (require.main === module) {
  const c = load();
  const shared = []; const sharedSet = new Set();
  SCRIPTS.forEach(f => { const p = path.join(ROOT, 'js', f); if (!fs.existsSync(p)) return; scanJS(fs.readFileSync(p, 'utf8'), !DATA_SCRIPTS.includes(f)).forEach(t => { if (!sharedSet.has(t)) { sharedSet.add(t); shared.push({ t, file: f }); } }); });
  c.text = c.text || { shared: [], pages: {} };
  c.text.shared = merge(c.text.shared, shared, f => ({ src: f.file }));
  let total = shared.length;
  PAGES.forEach(([file, key]) => {
    const p = path.join(ROOT, file); if (!fs.existsSync(p)) return;
    const found = scanHTML(fs.readFileSync(p, 'utf8')).filter(f => !sharedSet.has(f.t));
    c.text.pages[key] = merge(c.text.pages[key], found, f => ({ g: f.blk, sect: f.sect, near: f.near }));
    total += found.length;
  });
  save(c);
  console.log(`Scanned ${PAGES.length} pages and ${SCRIPTS.length} scripts: ${total} pieces of text. js/content.js updated.`);
}
module.exports = { scanHTML, scanJS, norm, parseContent };
