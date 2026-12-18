/* Shared helpers for the content API. Settings come from Vercel → Project → Settings → Environment Variables:
   ADMIN_PASSWORD  the password editors type in /admin
   GITHUB_TOKEN    a fine-grained GitHub token with "Contents: Read and write" on this repository only
   GITHUB_REPO     owner/name, e.g. ctrivedideloitte/studiofy-v2
   GITHUB_BRANCH   the branch Vercel deploys (usually main) */
const FILE = 'js/content.js', MARK = 'window.SF_CONTENT = ';
const HEAD = '/* Studiofy content. Written by the editor at /admin (and by cms/scan.js). Every page reads its words from here.\n   Hand edits are fine: what follows the equals sign must stay valid JSON. */\n';
const env = () => ({
  token: process.env.GITHUB_TOKEN, repo: process.env.GITHUB_REPO || 'ctrivedideloitte/studiofy-v2',
  branch: process.env.GITHUB_BRANCH || 'main', password: process.env.ADMIN_PASSWORD
});
async function gh(path, opts = {}) {
  const { token } = env();
  const r = await fetch('https://api.github.com' + path, Object.assign({}, opts, {
    headers: Object.assign({ Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'studiofy-admin' }, opts.headers || {})
  }));
  const body = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(body.message || ('GitHub ' + r.status)); e.status = r.status; throw e; }
  return body;
}
const parse = text => JSON.parse(text.slice(text.indexOf(MARK) + MARK.length).trim().replace(/;\s*$/, ''));
const serialise = c => HEAD + MARK + JSON.stringify(c, null, 1) + ';\n';
async function readContent() {
  const { repo, branch } = env();
  const f = await gh(`/repos/${repo}/contents/${FILE}?ref=${encodeURIComponent(branch)}`);
  const text = Buffer.from(f.content, 'base64').toString('utf8');
  return { sha: f.sha, content: parse(text) };
}
async function writeContent(content, sha, message) {
  const { repo, branch } = env();
  return gh(`/repos/${repo}/contents/${FILE}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, content: Buffer.from(serialise(content), 'utf8').toString('base64'), sha, branch }) });
}
function samePassword(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !b) return false;
  const x = Buffer.from(a), y = Buffer.from(b); if (x.length !== y.length) return false;
  return require('crypto').timingSafeEqual(x, y);
}
const send = (res, code, obj) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(obj)); };
module.exports = { env, readContent, writeContent, samePassword, send };
