# Arjun Sundararajan – comedy site

Personal comedy profile page for Arjun Sundararajan (@arjunsmyname), hosted on GitHub Pages at arjunsmyname.com (see `CNAME`).
Plain static site, no framework. `node scripts/build.mjs` renders `data/*.json` into `index.html`; commit the result.
Push to `main` and GitHub Pages serves it. GitHub does not run the build, so always build before committing.

## Structure
- `index.html` – page layout and fixed copy (hero, stats, about, booking). Never hand-edit between the `<!-- build:x -->` markers; the build overwrites it.
- `css/styles.css` – all styles. Colors and fonts are CSS variables at the top.
- `js/main.js` – hides past shows, filter chips, footer year. Don't put content here.
- `data/shows.json` – upcoming shows. Past dates hide automatically.
- `data/love.json` – the wall of love (compliments, comments, show feedback).
- `data/cities.json` – cities on the Coast to Coast map.
- `data/videos.json` – favorite reels/videos.
- `assets/` – images. `hero.jpg` (2400px) and `hero-1200.jpg` (phones, link previews). Reel thumbnails go in `assets/thumbs/`.
- `scripts/add-love.mjs` – CLI to append a wall-of-love entry (also rebuilds).
- `scripts/build.mjs` – renders shows, city map, wall of love and videos into `index.html`. No dependencies.
- `scripts/us-map.mjs` – generated map shapes and the lat/lng projection. Don't hand-edit.

## Look
Dark stage (#0E0D0C), marquee amber accent (#F2B33D), Bricolage Grotesque headings, Inter body.
Section headers are plain English with a short italic narration line under each.
Keep it that way unless Arjun asks. Mobile-first, accessible (real buttons/links, 4.5:1 contrast, alt text).

## Voice
Mostly English, first person, self-deprecating: Arjun talking directly to the visitor.
Tanglish only for the hero greeting and the Wall of love line unless Arjun asks for more.
Jokes may exaggerate about Arjun, never invent facts or quotes about others.

## Hero
Text lives in the dark space on the left of the photo and must never overlap Arjun (check 1100, 1440 and 1920px).
Below 900px the photo stacks on top with the text below it, and the nav sits above the photo.
Keep the photo credit (PC @vish_clicked, linked to Instagram) on any hero image change.

## Common tasks

### Add to the wall of love
When Arjun pastes a comment, compliment, screenshot text or show feedback, append it to `data/love.json`:
```json
{
  "quote": "Exact words, lightly cleaned up for typos only",
  "name": "First name or full name if given",
  "handle": "@handle if from social",
  "source": "instagram | youtube | facebook | show | email | whatsapp | other",
  "url": "link to the original comment/post if available",
  "date": "YYYY-MM-DD",
  "featured": false
}
```
Or run: `node scripts/add-love.mjs --quote "..." --name "..." --handle "@..." --source instagram`.
Rules: only add real comments Arjun provides, never invent or embellish quotes. Keep the person's words.
If a name/handle isn't given, leave it empty (no attribution is shown). For comments exported from Instagram,
leave name, handle and url empty: Arjun wants the comment text only. Skip emoji-only comments. Set `featured: true` only when asked.

### Add a video
Append to `data/videos.json`: `{ "title": "...", "url": "https://www.instagram.com/reel/...", "thumbnail": "assets/thumbs/<name>.jpg" }`.
Use the reel's Instagram cover (the `og:image` on its public page); it already includes a play button, so the site adds none.
Save a local copy, since Instagram image URLs expire. Thumbnail is optional (without one, the title fills the card); save it as a 9:16 JPG under ~200 KB.

### Add or update a show
Edit `data/shows.json`. `date` (YYYY-MM-DD) is used for sorting and hiding past shows; `dateLabel` is what's shown.

### Add a city to the map
Append to `data/cities.json`: `{ "city": "...", "state": "WA", "lat": 47.6, "lng": -122.3, "timezone": "Pacific" }`.
`timezone` is Pacific, Mountain, Central or Eastern. Optional: `venue`, `date` (shown as written), `link` (clip or photo), `home`.
The dot, caption and counts under the map update on build; the "cities" stat near the top of `index.html` is fixed copy, so update it too.

## Check before committing
- Rebuild after any data change: `node scripts/build.mjs`
- Validate JSON: `node -e "for (const f of ['shows','love','videos','cities']) JSON.parse(require('fs').readFileSync('data/'+f+'.json'))"`
- Preview locally: `python3 -m http.server 8000` then open http://localhost:8000, or just open `index.html` in a browser.

## Backlog (next versions)
- Optional: embed reels inline instead of linking out.
- Optional: a "submit a compliment" form (e.g. Google Form link) that Arjun reviews before adding.
