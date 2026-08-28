# ASAL 40 — UC Berkeley

Website for the **40th Annual Symposium on Arabic Linguistics**, hosted by the
Department of Middle Eastern Languages and Cultures at UC Berkeley.

A static, dependency-free site built with plain HTML/CSS/JS — no build step,
ready for GitHub Pages.

## Structure

```
index.html        Landing page (title, dates, program + logistics)
about.html        About ASAL, the host department (MELC), and the society
keynotes.html     Keynote speakers (placeholders until announced)
program.html      Call for papers, conference info, schedule (day tabs)
logistics.html    Travel from airports, transit, parking, hotels, the area
assets/css/style.css   Design system (Berkeley Blue + California Gold)
assets/js/main.js      Mobile nav toggle + program day tabs
.nojekyll         Serve files as-is (skip Jekyll processing)
```

## Editing content

All content is plain HTML — open a page and edit the text. Common updates:

- **Dates / location** — the fact card in `index.html` and the cards in `program.html`.
- **Keynotes** — replace the placeholder cards in `keynotes.html`. Each speaker is one
  `.card.speaker` block; swap the `.tba` badge, name, and role, and replace the `.avatar`
  symbol with an `<img>` once you have a photo.
- **Program** — fill in the `.sched-row` items in `program.html`. Add a day by copying a
  `tab` button and its matching `tabpanel`.
- **Hotels / logistics** — the `.listrow` items in `logistics.html`.

## Preview locally

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Deploy to GitHub Pages

### Option A — `asal40.github.io` (recommended, root domain)

This gives the clean URL `https://asal40.github.io`. It requires a GitHub
**account or organization** named `asal40`.

1. Create a GitHub account/organization named **`asal40`** (the username must match exactly).
2. Create a **public** repository named **`asal40.github.io`** under that account.
3. Push these files to the `main` branch of that repo:
   ```bash
   git remote add deploy https://github.com/asal40/asal40.github.io.git
   git push deploy main
   ```
   (or upload the files through the GitHub web UI).
4. In the repo, go to **Settings → Pages**, set **Source = Deploy from a branch**,
   **Branch = `main` / root**, and save.
5. The site goes live at **https://asal40.github.io** within a minute or two.

### Option B — project page (no new account needed)

Push this repo as-is and enable Pages under **Settings → Pages** (Branch `main`, root).
It will be served at `https://<your-username>.github.io/asal40berkeley/`. All links are
relative, so it works at either URL with no changes.

> A custom domain (e.g. `asal40.org`) can be added later under Settings → Pages →
> Custom domain, which creates a `CNAME` file.
