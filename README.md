# Amanda Shiromani — Portfolio

This repository contains a modern, responsive personal portfolio website for Amanda Shiromani.

To view locally:

1. Open `index.html` in a browser (double-click) or serve the folder with a static server (recommended):

```powershell
cd "c:\Users\Ama Shi\OneDrive\Documents\Portfolio"
python -m http.server 8000
```

2. Open http://localhost:8000 in your browser.
3. Add or replace your profile photo at `images/amanda.jpg`.

Files:
- `index.html`
- `assets/css/styles.css`
- `assets/js/main.js`
- `assets/js/config.js`
- `apps-script/Code.gs`
- `images/amanda.jpg`

Contact form configuration:

- The contact form submits directly to a Google Apps Script web app configured via `scriptUrl` in `assets/js/config.js` (reference script in `apps-script/Code.gs`).

After deploying the Google Apps Script web app and setting `scriptUrl`, the contact form delivers messages directly to Gmail and shows inline validation, sending, and confirmation states.

Notes:
This is a lightweight static scaffold focused on a premium dark theme and glassmorphism design.
