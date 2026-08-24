# Epic Free Games 🎮

<img src="https://api.visitorbadge.io/api/VisitorHit?user=anshverma1975&repo=epic-free-game-tracker&label=VIEWS&countColor=7c3aed&labelColor=1e1b4b" alt="Views" />

A minimal web app that shows the current and upcoming free games on the Epic Games Store.

## Deploy to Vercel (2 minutes)

### Option A — Deploy from GitHub (recommended)
1. Push this folder to a GitHub repo
2. Go to [vercel.com](https://vercel.com) → **Add New Project**
3. Import your repo → click **Deploy**
4. Done! Vercel auto-detects Next.js.

### Option B — Deploy with Vercel CLI
```bash
npm i -g vercel
cd epic-free-games
vercel
```
Follow the prompts — it'll be live in ~60 seconds.

## Run locally
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

## How it works
- `/pages/api/free-games.js` — serverless function that proxies the Epic Games Store API (avoids CORS)
- `/pages/index.js` — the UI, fetches from the API route and renders cards with live countdown timers
- Responses are cached for 1 hour via `Cache-Control` headers

## No API key needed
Uses Epic's public promotions endpoint. No authentication required.
