# Arjun Sundararajan – Comedy

Personal comedy profile page: shows, wall of love, videos and booking. A plain static site for GitHub Pages.

## Put it on GitHub Pages
1. Create a new GitHub repo (e.g. `arjun-comedy`, or `<your-username>.github.io` for a root URL).
2. Upload everything in this folder (or `git init && git add . && git commit -m "First version" && git push`).
3. In the repo: **Settings → Pages → Build and deployment → Deploy from a branch**, branch `main`, folder `/ (root)`.
4. Your site goes live at `https://<your-username>.github.io/<repo>/` within a minute or two.

## Update it
- **Wall of love:** add an entry to `data/love.json` (or ask Claude Code: "add this comment to the wall of love: …").
- **Videos:** add to `data/videos.json`.
- **Shows:** edit `data/shows.json`. Past shows hide automatically.

You can edit these files right in GitHub's web editor; the site updates after you commit.

## Preview locally
```
python3 -m http.server 8000
```
Then open http://localhost:8000.

See `CLAUDE.md` for full conventions.
