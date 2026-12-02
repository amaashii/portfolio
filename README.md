# Amanda Shiromani — Portfolio

This repository contains a modern, responsive personal portfolio website for Amanda Shiromani.

To view locally:

1. Open `index.html` in a browser (double-click) or serve the folder with a static server (recommended):

```powershell
cd "c:\Users\Ama Shi\OneDrive\Documents\Portfolio"
python -m http.server 8000
```

2. Open http://localhost:8000 in your browser.
3. Replace placeholders `YOUR_GITHUB_URL` and `YOUR_LINKEDIN_URL` in `index.html` with real links.
4. Add `assets/Amanda_Shiromani_CV.pdf` if you want the CV download to work.
5. Add your profile photo at `assets/img/profile.svg` or replace with a JPG/PNG at the same path (square image recommended). The file currently contains a neutral placeholder.

Files added:
- `index.html`
- `assets/css/styles.css`
- `assets/js/main.js`
-- `assets/Amanda_Shiromani_CV.pdf` (placeholder, not included)
-- `assets/img/profile.jpg` (profile photo placeholder)

Contact form configuration:

- Open `assets/js/config.js` and fill one of the options:

	- EmailJS: set `USER_ID`, `SERVICE_ID`, `TEMPLATE_ID` and create an EmailJS template that forwards form submissions to `amandashiromani40@gmail.com`.
	- Formspree: set `FORMSPREE_ENDPOINT` to your Formspree form URL.

After configuring, the contact form will send real emails and show success/error feedback.

Notes:
This is a lightweight static scaffold focused on a premium dark theme and glassmorphism design.
