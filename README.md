# CampusHire — B.Tech Resume Builder

A resume building app for B.Tech students with a guided step-by-step wizard and an HR talent search portal.

## Features

### For students (all profiles welcome)
- **Step-by-step wizard** — personal info, education, summary, skills, projects, internships, certifications
- **Tips & examples** on every section so average students know what to write
- **Flexible completeness** — projects OR experience, achievements OR certs (not only for toppers)
- **Completeness score** — see what's missing before submit
- **Draft save** — continue later with your college email
- **Print / PDF** from the review screen

### For HR / recruiters
- **Keyword search** across names, colleges, skills, project text
- **Filters**: branch, graduation year, CGPA range, skills (comma-separated), internship flag, min completeness
- **Popular skill chips** for quick filtering
- **Full resume view** with print support

## Progressive Web App (PWA)

CampusHire is installable as a PWA with **standalone** display (no browser address bar).

### Install on Android (Chrome)
1. Open the site (HTTPS or `localhost` in dev).
2. Tap **Install** in the banner, or menu → **Install app** / **Add to Home screen**.

### Install on iPhone (Safari)
1. Open the site in **Safari**.
2. Tap **Share** → **Add to Home Screen**.
3. Launch from the home screen — opens full-screen without Safari UI.

### Files
- `client/public/manifest.json` — app name, icons, `display: standalone`
- `client/public/sw.js` — offline shell caching + API network-first
- `client/public/icons/` — 192px, 512px, and Apple touch icons

Production: run `npm run build` in `client`, then `npm run preview` to test install prompts (requires service worker over HTTPS/localhost).

## Quick start

```bash
# Install dependencies
npm install
cd client && npm install
cd ../server && npm install
cd ..

# Run both API and frontend
npm run dev
```

- **Student builder**: http://localhost:5173/build
- **HR portal**: http://localhost:5173/hr

## Tech stack

- **Frontend**: React 19, Vite, Tailwind CSS 4, React Router
- **Backend**: Express.js, JSON file storage (`server/data/resumes.json`)

## Submit flow

1. Student builds resume and saves drafts (auto-linked by email).
2. On **Review**, click **Submit to HR pool** (requires ≥60% completeness).
3. Only `submitted: true` resumes appear in HR search.

## API

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/resumes` | Search submitted resumes (query params) |
| GET | `/api/resumes/:id` | Full resume |
| GET | `/api/resumes/email/:email` | Resume by student email |
| POST | `/api/resumes` | Create/update resume |
| GET | `/api/filters/meta` | Branches, years, top skills |
