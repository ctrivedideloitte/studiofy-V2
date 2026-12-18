/* GET /api/content: the latest content straight from GitHub (newer than the deployed copy right after a publish). */
const { env, readContent, send } = require('./_github');
module.exports = async (req, res) => {
  if (!env().token) return send(res, 503, { error: 'not-configured', message: 'GITHUB_TOKEN is not set in Vercel yet.' });
  try { const { content } = await readContent(); send(res, 200, { content }); }
  catch (e) { send(res, 502, { error: 'github', message: e.message }); }
};
