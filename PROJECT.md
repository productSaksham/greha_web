# Greha (greha.in) — public website

A premium, minimal, white website for curated properties (buy and rent) and home loans.
The approved design is `docs/prototype/greha-prototype.html`. The site must match it in
layout, spacing, wording and behaviour, on desktop and at 390px wide.

## Rules
- Next.js (App Router) + TypeScript + Tailwind CSS + `@supabase/supabase-js`. No other libraries.
- Fonts via `next/font`: Inter for all text, Playfair Display (weight 500) for the home hero heading only.
- The site has NO login. It uses ONLY the publishable (anon) key. Never use or ask for the secret / service-role key.
- The site may read only the view `public_properties`, and call only `create_loan_lead` and `create_property_lead`.
- Forms POST to small Next.js routes (`/api/leads/loan`, `/api/leads/enquiry`) which call those functions.
- Do not store anything in the browser. Do not log phone numbers.
- Never show an owner's name or phone.
- Colours: white page, deep purple #1A0033 for buttons and accents, text #111111 / #2B2B2E / grey #6B6B70, lines #ECECEC, coral #EB493A only inside the logo.
- Do NOT build: the "Sample website" chip, "Demo:" notes, the font switcher, the in-browser lead list, sample properties or drawn placeholder photos. No "Post a property" anywhere.

## Where things are
- `src/app/` pages: `/`, `/buy`, `/rent`, `/loans`, `/p/[slug]`, `/api/leads/loan`, `/api/leads/enquiry`, sitemap, robots
- `src/lib/` data and helpers (`properties.ts` reads the view, `format.ts` prices, `filters.ts`, `loans.ts`)
- `src/components/` header, footer, cards, filters, call back window, EMI calculator, photos viewer
- `docs/TESTING.md` test checklist, `docs/DEPLOY.md` Vercel steps
- Contact numbers: `src/lib/site.ts`

## Environment
Copy `.env.example` to `.env.local` and fill in:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_SITE_URL` (for example https://greha.in)

`.env.local` is never shared or committed.

## How to run
```
npm install
npm run dev      # then open http://localhost:3000
npm run build    # check a production build
```
(If npm complains about cache permissions, add `--cache ./.npm-cache` to the install command.)

## Property enquiry (replaces "Request a visit")
- The property page has a six-step enquiry (same steps as the dashboard's New lead form). It posts to `/api/leads/enquiry`, which calls the database function `create_property_lead` (migration 0015 in the CRM project).
- Apply migration 0015 BEFORE putting this version of the website live. The old 4-argument function is dropped by 0015, so an older website could not send visit requests after that.
- Localities offered in the form are the ones the published properties are in (visitors cannot read the localities table).

## Vercel settings

Add these two Environment Variables for Production before deploying: NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (same values as .env.local).
