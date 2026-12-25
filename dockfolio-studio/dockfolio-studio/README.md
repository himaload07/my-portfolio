# Dockfolio Studio — Editable Portfolio (GitHub Pages Ready)

A pure, fully editable multi-page portfolio website with a macOS desktop aesthetic and built-in **GitHub Pages publishing & direct browser editing**.

## Portfolio Flow
1. **Cover / Home** (`index.html`) — Interactive desktop cover with draggable windows, folders, and quick chapter jump
2. **About Me** (`about.html`) — Portrait, bio, skills, and timeline
3. **Table of Contents** (`contents.html`) — Numbered Finder-style chapter & project index (with one-click **auto-fill from works**)
4. **Works** (`work.html` & `project.html?slug=...`) — Category-filtered showcase and full case studies
5. **CTA & Contact** (`contact.html`) — Closing CTA, email, socials, and local message inbox
6. **Master Studio** (`admin.html`) — Single master login to edit every section, upload photos, and publish to GitHub

*(Default starter password: **`demo1234`** — change it right away under **security & github**.)*

## How to Host, Operate & Edit on GitHub (Free)
1. Create a new **public repository** on GitHub (e.g. `my-portfolio`).
2. Upload **all files and folders** from this directory — including `.nojekyll` and `.github/workflows/deploy-pages.yml` (drag-and-drop works on github.com since Git isn't required!).
3. In your repo go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
4. GitHub automatically publishes your portfolio live at `https://<your-username>.github.io/<repo-name>/`.

### Edit & Publish Live Directly From Your Browser
1. Open `https://<your-username>.github.io/<repo-name>/admin.html` and sign in with your master password.
2. Create a **GitHub Fine-Grained Personal Access Token** (`Settings → Developer settings → Personal access tokens → Fine-grained tokens`) with **Contents: Read and write** on just your portfolio repo.
3. Paste your username, repo name, branch (`main`), and token in **security & github → save connection**.  
   *(Your token stays ONLY in your browser's `localStorage` — it is never committed to GitHub or `data.js`.)*
4. Make any edits (live on-page or in `admin.html`) and click **↑ publish to github**! GitHub commits `data.js` and rebuilds your live site automatically in ~30 seconds.

## Local / Offline Use
You can also double-click `index.html` anytime without GitHub or hosting. Click **↓ save data.js** whenever you want edits saved permanently into the folder.
