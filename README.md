# MyAmazon — Lightweight Amazon-Style Storefront

A single-repo, lightweight Amazon-style e-commerce application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Supabase (PostgreSQL)**, and **Stripe Checkout**. Designed for effortless one-click deployment on **Vercel** from GitHub.

## Highlights
- **3,207 Amazon-style products** across **14 major departments** and 64 subcategories (with ASIN IDs, ratings, review counts, Today's Deals discounts, Best Seller & Prime badges, and "About this item" bullets)
- **Fast browsing**: server-side pagination (24 items/page), PostgreSQL full-text search, category/price/brand/rating filters, and native `loading="lazy"` product images
- **Guest Shopping & Checkout** (no login required): `localStorage` shopping cart + guest shipping form + **Stripe Checkout** + **Stripe Webhook** + guest order lookup by email or order number
- **Single Vercel deployment**: frontend + Stripe API routes + webhook all live in one Next.js repo

---

## 1. Local Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
> The app works immediately out of the box using its built-in 3,207-product catalog fallback even before you add Supabase or Stripe keys.

---

## 2. Connect Supabase & Seed 3,207 Products

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in Supabase and run the entire contents of [`supabase/schema.sql`](./supabase/schema.sql).
3. Copy your keys from **Project Settings → API** into `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
4. Seed all 3,207 products in one command:

```bash
npm run seed
```

---

## 3. Connect Stripe Checkout & Webhooks

1. Copy your API keys from the [Stripe Dashboard](https://dashboard.stripe.com/test/apikeys) into `.env.local`:
   - `STRIPE_SECRET_KEY`
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
2. For local webhook testing with Stripe CLI:
   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```
   Copy the signing secret (`whsec_...`) into `STRIPE_WEBHOOK_SECRET`.
3. In production (Vercel), create a Stripe Webhook pointing to:
   ```
   https://<your-vercel-domain>/api/webhooks/stripe
   ```
   Select the event **`checkout.session.completed`**, then add its signing secret as `STRIPE_WEBHOOK_SECRET` in Vercel.

---

## 4. Deploy to Vercel (via GitHub)

1. Push this repository to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial lightweight Next.js + Supabase + Stripe storefront"
   git branch -M main
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```
2. Import the repository in [vercel.com/new](https://vercel.com/new) (Framework Preset: **Next.js**).
3. Add these Environment Variables in Vercel Project Settings:
   - `NEXT_PUBLIC_APP_URL` (`https://your-project.vercel.app`)
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `STRIPE_SECRET_KEY`
   - `STRIPE_WEBHOOK_SECRET`
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
4. Click **Deploy** — both the storefront and Stripe API routes deploy together automatically.
