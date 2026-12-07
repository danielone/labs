# Shoppy — AI shopping assistant prototype

Coded prototype of the Shoppy web app (React + Vite + TypeScript + Tailwind v4 + Radix UI), built from the Figma screens
(empty state → results → added products) and styled with Untitled UI tokens (colors, type scale, shadows, radii).

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build -> dist/
```

## Flow

1. **Start** – empty state with checkable criteria chips (selecting chips builds the prompt).
2. **Click the message input** – the prompt fills in: *"I need help finding a standing desk no wider than 48"…"*
3. **Send / Enter** – chat streams a reply, product cards load (skeletons), and the right panel builds the criteria step by step.
4. **Add** a desk (or **heart** it) – the **List** tab is brought into focus with a count badge and compact product cards.
   Cards have an ellipsis menu; the carousel scrolls (arrows, trackpad, keyboard).
5. Criteria are editable (price range slider, max width, tags, availability) → **Apply changes** re-runs results with loaders.
   **Reset to default**, **Suggest more criteria (AI)**, and the follow-up chips (*Under $700*, *Pickup in Manhattan*, …) all work.

Data (brands, prices, retailers) is sample data. Product images were generated in Figma.

## Deploy to Vercel

Import the repo in Vercel and set **Root Directory** to `shoppy` (framework preset: Vite — auto-detected,
build command `npm run build`, output `dist`). Or with the CLI:

```bash
cd shoppy && npx vercel --prod
```
