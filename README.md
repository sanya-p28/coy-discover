# Coy — Discover

A mobile-first swipe discovery experience built for the Coy SDE Intern Assignment using Next.js (App Router), TypeScript, and Tailwind CSS.

## Key Features
- **Interactive Swipe Cards:** Smooth touch and pointer drag gestures with live LIKE/PASS stamps alongside accessible Pass and Like button controls.
- **Privacy-First Mutual Matching:** Mutual matches reveal only when both users like each other; one-way likes remain hidden on the backend (`likedCurrentUser` is stripped before serving `/feed`).
- **Persistent State:** Swipes and matches persist across page reloads via `/feed`, `/swipe`, and `/matches` API routes backed by local JSON storage (`data/profiles.json` and `data/swipes.json`).
- **Mobile-First Navigation:** Clean bottom tab navigation switching between **Home** and **Discover**, with dedicated **Cards** and **Matches** sub-views and an empty-state screen once all profiles have been viewed.

## Tech Stack
- **Framework:** Next.js (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **Persistence:** Local JSON file storage

## Project Structure
```text
coy-discover/
├── app/
│   ├── api/
│   │   ├── feed/route.ts      # GET unswiped profiles (sanitized)
│   │   ├── swipe/route.ts     # POST swipe decision & mutual match check
│   │   └── matches/route.ts   # GET confirmed mutual matches
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx               # Mobile-first Discover UI & swipe gestures
├── data/
│   ├── profiles.json          # Seeded user profiles
│   └── swipes.json            # Persisted swipe history
├── lib/
│   ├── seed.ts                # Initial 30 seed profiles
│   └── store.ts               # JSON read/write & privacy sanitization logic
└── next.config.ts             # Rewrites /feed, /swipe, /matches to /api/*
