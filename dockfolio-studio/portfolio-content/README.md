# Portfolio Content Vault (`portfolio-content/`)

Keep this folder untouched whenever you update website code files (`index.html`, `about.html`, `contents.html`, `work.html`, `project.html`, `contact.html`, `admin.html`, `app.js`, `admin.js`, `styles.css`, `data.js`).

## Folder Layout
- `projects.js` — Your separate projects, case-study details, media references, and saved templates.
- `photos/` — Store all uploaded project covers and gallery photos here (reference as `portfolio-content/photos/your-photo.jpg`).
- `videos/` — Store all uploaded project videos here (reference as `portfolio-content/videos/your-video.mp4`).
- `templates/` — Store exported reusable project template `.json` files here.

## Tip for GitHub Pages
- GitHub accepts individual videos up to **25 MB** via web upload (and up to **100 MB** via API/Git). For larger 4K reels, paste a YouTube or Vimeo link inside the project's `video url` field — it plays cleanly with zero repo bloat!
- In `admin.html → security & github`, use **↑ rewrite projects.js (vault)** or **↑ select & overwrite files on github** to update files in place **without deleting old files first**.
