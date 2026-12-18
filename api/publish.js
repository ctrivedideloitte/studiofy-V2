/* POST /api/publish  { password, name, note, baseVersion, content, check }
   Checks the password, makes sure nobody published in the meantime, and commits js/content.js to GitHub.
   Vercel sees the commit and redeploys the site (about a minute). With check: true it only checks the password. */
const { env, readContent, writeContent, samePassword, send } = require('./_github');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { error: 'method' });
  const cfg = env();
  if (!cfg.password || !cfg.token) return send(res, 503, { error: 'not-configured', message: 'ADMIN_PASSWORD or GITHUB_TOKEN is not set in Vercel yet.' });
  let b = req.body; if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  b = b || {};
  if (!samePassword(b.password, cfg.password)) { await new Promise(r => setTimeout(r, 600)); return send(res, 401, { error: 'password', message: 'That password is not right.' }); }
  if (b.check) return send(res, 200, { ok: true });
  const c = b.content;
  if (!c || typeof c !== 'object' || !c.data || !c.text || !Array.isArray(c.team)) return send(res, 400, { error: 'shape', message: 'The content is incomplete, nothing was published.' });
  const size = JSON.stringify(c).length; if (size > 3e6) return send(res, 413, { error: 'size', message: 'The content is too large.' });
  try {
    const cur = await readContent();
    if (Number(b.baseVersion) !== Number(cur.content.version)) {
      return send(res, 409, { error: 'conflict', version: cur.content.version, by: cur.content.by, updated: cur.content.updated,
        message: `Someone else published (version ${cur.content.version}, by ${cur.content.by || 'someone'}) after you started.` });
    }
    const name = String(b.name || 'Someone').slice(0, 60).replace(/[\r\n]/g, ' ');
    const note = String(b.note || '').slice(0, 200).replace(/[\r\n]/g, ' ');
    c.version = (Number(cur.content.version) || 0) + 1; c.updated = new Date().toISOString(); c.by = name;
    const r = await writeContent(c, cur.sha, `Content v${c.version} by ${name}${note ? ': ' + note : ''}`);
    send(res, 200, { ok: true, version: c.version, updated: c.updated, commit: r.commit && r.commit.html_url });
  } catch (e) { send(res, 502, { error: 'github', message: 'GitHub said: ' + e.message }); }
};
