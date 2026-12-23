# Meridian — Online Courses UI

A responsive front-end prototype for a university-backed online learning platform (similar in domain to Coursera, with a modern editorial dark/light studio interface).

## Key Features

- **Adaptive Dark & Light Themes:** Midnight Studio and Warm Paper themes persisted in `localStorage`.
- **Interactive Course Catalog:** Filter 9 university & research lab tracks by category, level, credential format, or keyword.
- **Command Palette (`⌘K` / `Ctrl+K`):** Instant keyboard-driven search across courses, partners, and skills.
- **Syllabus Modal & My Learning Path:** Inspect weekly module accordions and save tracks to a persistent slide-over curriculum drawer.
- **Career Roadmaps & Studio Preview:** Switch between role-based career tracks and preview lecture, live sandbox, and peer critique modes.
- **Responsive Design:** Fluid layouts tested at desktop (`1280×800`) and mobile (`390×844`) viewports with `prefers-reduced-motion` support.

## Structure

- `index.html` — page sections, modals, command palette, and learning path drawer
- `styles.css` — theme tokens, responsive grid layouts, glassmorphic cards, and animations
- `data.js` — course catalog, weekly syllabi, career roadmaps, and studio preview data
- `app.js` — filtering, search modal, syllabus accordion, theme switcher, and localStorage state

## Running Locally

Open `index.html` directly in a browser, or start a quick static server:

```bash
python -m http.server 4173
```
