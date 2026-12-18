# Content editor (/admin)

Every word on the Studiofy site lives in one file, `js/content.js`. People edit it in a browser at
**`https://<your-site>.vercel.app/admin`**. No code, no GitHub account.

```
 Content writer                 Vercel                          GitHub                    Vercel
 /admin  ── Publish + password ─▶ /api/publish ── commit ──────▶ js/content.js ── deploy ─▶ live site (~1 min)
```

## What can be edited

| In the editor | What it changes |
|---|---|
| Home | Opening word, statement, numbers, four moves, capabilities, pillars, quotes, leadership, all home headings |
| About | At a glance, timeline, word wall, traits, hiring, industry explorer |
| Work & case studies | Every case study (card + full page) |
| Service catalogue | Page text and the project sheets behind each pillar |
| Crafts | Intro, six skills, growth steps, craft cards |
| News & events | Posts (card + article page, with full article text), recognition |
| Experience Summit | Summit page text and details |
| Designers | The names (and studio, optional photo) on the people wall |
| Studios | The seven studios: lines, leads, rituals, numbers |
| Menu, footer & labels | Menu, footer, buttons, small labels drawn by the scripts |

The search box at the top finds any word on the site and lets you edit it right there.

Images are not edited here: they stay in `assets/` (team photos go in `assets/team/`, then type the file name next to the person).

## One-time setup (developer, ~10 minutes)

1. **GitHub token.** github.com → Settings → Developer settings → Fine-grained tokens → Generate.
   Repository access: *Only select repositories* → this repo. Permissions: **Contents: Read and write**. Copy the token.
2. **Vercel environment variables.** Vercel → this project → Settings → Environment Variables (Production):
   - `ADMIN_PASSWORD` the password you give editors
   - `GITHUB_TOKEN` the token from step 1
   - `GITHUB_REPO` e.g. `ctrivedideloitte/studiofy-v2`
   - `GITHUB_BRANCH` the branch Vercel deploys, usually `main`
3. **Redeploy once** (Deployments → ⋯ → Redeploy) so the variables load.
4. Open `/admin`, change one word, Publish. Check the commit appears in GitHub and the site updates.

Vercel picks up `api/content.js` and `api/publish.js` as functions on its own. Nothing to install.

## How it is wired

- `js/content.js` sets `window.SF_CONTENT`. Every page loads it first, then `js/content-apply.js`, then its own scripts.
- **Structured content** (`data`, `about`, `skills`, `catalogueProjects`, `team`, `hero`) is read by the page scripts
  (`data.js` now just points `window.SF` at `SF_CONTENT.data`; `about.js`, `skills.js`, `teamwall.js`, `opener.js`, the
  catalogue page and the article page read their parts).
- **Page text** (`text.pages.<page>` and `text.shared`) is every heading, line and button written into the HTML or drawn by the
  scripts. Each entry is `{ t: text in the code, v: text to show }`. `content-apply.js` swaps in every changed `v`, also on text
  the scripts draw later. The HTML itself is never rewritten.
- **Preview** stores the draft in the browser and opens the site with `?preview=1`; a banner shows it is not published.
- **Two editors at once:** publish checks the version; if someone published in between, the editor offers to put your
  changes on top of theirs.
- Every publish is a normal commit (`Content v12 by Name: note`), so history and rollback are plain Git
  (or Vercel → Deployments → Promote an older one).

## When the HTML or scripts change

New headings or buttons added in code are not in the editor until you run:

```
node cms/scan.js
```

It adds new text, keeps every edit already made, and hides text that no longer exists. Commit `js/content.js` after.
Run it after pulling the latest content, so you don't overwrite edits made in /admin since your last pull.

## Running the site locally (event day)

`git pull` (or download the repo as a ZIP from GitHub) and open the site as before. The content is in `js/content.js`,
so the local copy shows exactly what was last published, offline. `/admin` opens locally too, read-only (Publish is off).
Freeze edits a few days before the event, pull once, check it, and keep that copy.
