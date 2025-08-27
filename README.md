# Aura Calendar

A modern, elegant personal calendar built with React + Vite, designed for clarity and delight.

## ✨ Features
- Monthly calendar grid with weekday headers and Today/Prev/Next controls
- Event management per day: add, edit, delete (no refresh required)
- Natural‑language Quick Add in the header
  - Examples: `Coffee with Alex tomorrow at 3pm`, `Team sync today 9`, `Workout 2025-01-15 at 6pm`
- Event indicators on days + in‑cell previews ("+N more")
- Toast feedback for add/edit/delete
- Animated highlight on the day cell when an event is added
- Dark mode toggle (persisted)
- Background themes (persisted)
  - Calm, Sunset, Aurora, Animated gradient, Aurora blobs, or None
- Keyboard shortcuts
  - `G` open Today, `N` new event on Today
- LocalStorage persistence (per‑day `yyyy-MM-dd` keys)

## 🧰 Tech stack
- React 18, TypeScript, Vite
- Tailwind CSS
- date‑fns
- lucide‑react icons

## 🚀 Getting started
1. Install dependencies
```bash
npm install
```
2. Start dev server
```bash
npm run dev
# http://localhost:5173
```
3. Build for production
```bash
npm run build
npm run preview
```

## 📁 Project structure
```
src/
  App.tsx                # App shell, header, quick add, themes, toasts
  main.tsx               # React entry
  index.css              # Tailwind and custom animations/backgrounds
  components/
    Calendar.tsx         # Monthly grid, event previews, highlight on add
    DayModal.tsx         # Day events list + inline add/edit/delete
    Modal.tsx            # Accessible modal + portal
  lib/
    date.ts              # Date helpers (keys, formatting)
    storage.ts           # LocalStorage helpers (get/add/update/delete)
    nlp.ts               # Lightweight quick‑add parser
  types.ts               # Shared types
```

## 🧪 Quick Add parser
Supported phrases (best‑effort):
- `today`, `tomorrow`
- Times like `3pm`, `15:30`, `at 9`, `at 7:15pm`
- Explicit date `YYYY-MM-DD`

Heuristics:
- Bare small hours (<= 7) become evening by default (e.g., `6` → `18:00`).

## 🎨 Customization
- Toggle dark mode in the header (persisted via `localStorage:aura.theme`)
- Background theme selector (persisted via `localStorage:aura.bg`)
  - Animated and Aurora Blobs add subtle motion behind content
- Tailwind theme colors configured in `tailwind.config.js`

## ⌨️ Shortcuts
- `G` – Jump to Today (opens Day modal)
- `N` – New event on Today (opens Day modal)

## 🗃️ Data storage
- Stored in `localStorage` under `aura.events`
- Events keyed by date: `yyyy-MM-dd` → array of `{ id, title, time? }`

## 🔧 Troubleshooting
- If dev server fails on PostCSS config with ESM/CJS issues, ensure `postcss.config.cjs` exists
- If Vite can’t find `esbuild`, run `npm install -D esbuild@latest` and reinstall
- LocalStorage blocked? Try an incognito window or another browser profile

## 📝 License
MIT
