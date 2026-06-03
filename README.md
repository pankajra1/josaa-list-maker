# JoSAA Priority List Maker

Build and reorder your JoSAA choice list in the browser. Search IITs, NITs, IIITs, and GFTIs, export to PDF, and keep your work saved locally.

## Features

- Filter and search institute–program pairs
- Drag-free reordering with up/down controls
- **Auto-save** to `localStorage` (survives reload and tab switches)
- **Export / import backup** JSON for moving lists between browsers
- PDF export of your ordered priority list

## Local development

```bash
npm install
npm run dev
```

Open http://localhost:5173

To refresh choice data from JoSAA HTML dumps (files must be in the project root):

```bash
npm run dev:refresh-data
```

## Production build

```bash
npm run build
npm run preview
```

## Deploy to GitHub Pages

```bash
set GITHUB_PAGES=true
npm run build
```

Then publish the `dist/` folder (e.g. with GitHub Actions or by pushing `dist` to `gh-pages`).

## Push to GitHub

From the project folder (first-time push):

```powershell
cd c:\Users\HP\josaa-list-maker
git add .gitignore README.md index.html package.json package-lock.json vite.config.js scripts src
git commit -m "Add JoSAA priority list maker with local persistence"
git push -u origin main
```

If the remote already has commits, pull first:

```powershell
git pull origin main --rebase
git push origin main
```

## Data files

- `src/data/josaa-options.json` — parsed choices used by the app (committed).
- `*.html` source dumps — optional, gitignored; run `npm run parse-data` locally to regenerate JSON.
