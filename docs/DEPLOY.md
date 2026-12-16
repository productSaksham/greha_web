# Deploying Greha on Vercel (do these yourself, step by step)

Nothing has been deployed. These are the exact steps for when you are ready.

## Before you start
1. Run the checklist in `docs/TESTING.md` locally.
2. Replace the placeholders:
   - Phone and WhatsApp number: `src/lib/site.ts` (currently the sample +91 98100 00000).
   - Hero photo: replace `public/hero.jpg` with your own (about 2200px wide).
   - Logos: `public/logo-white.svg` and `public/logo-dark.svg` already come from the prototype.
3. Run `npm run build`. It must finish without errors.

## 1. Put the code on GitHub
1. Go to github.com, click **New repository**, name it `greha-web`, keep it **Private**, and do not add a README. Click **Create**.
2. In Cursor's terminal, in the project folder, run these one at a time:
   ```
   git init
   git add .
   git commit -m "Greha website"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/greha-web.git
   git push -u origin main
   ```
3. Check on GitHub that `.env.local` is NOT in the file list. (It is hidden on purpose. `.env.example` should be there.)

## 2. Create the Vercel project
1. Go to vercel.com and sign in with GitHub.
2. Click **Add New → Project**, pick `greha-web`, click **Import**.
3. Framework shows as **Next.js**. Leave the build settings alone.
4. Open **Environment Variables** and add these three (Production, Preview and Development all ticked):
   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | your Supabase project address |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | your **publishable** key |
   | `NEXT_PUBLIC_SITE_URL` | `https://greha.in` |
   Never add the secret key.
5. Click **Deploy**. Wait for "Congratulations". Open the `.vercel.app` address and run the checklist on it.

## 3. Connect greha.in
1. In the project go to **Settings → Domains**, add `greha.in` and also `www.greha.in`.
2. Vercel shows the exact DNS records to create. At the company where you bought the domain, add what Vercel shows. Usually:
   - `A` record, name `@`, value `76.76.21.21`
   - `CNAME` record, name `www`, value `cname.vercel-dns.com`
   Use the values Vercel shows if they differ.
3. Wait (minutes to a few hours) until both show a green tick. Vercel adds the padlock (https) by itself.
4. Make `www.greha.in` redirect to `greha.in` (Vercel offers this next to the domain).

## 4. After it is live
- In Supabase, make sure the publishable key may call only `public_properties`, `create_loan_lead` and `create_property_lead`.
- Run `docs/TESTING.md` again on https://greha.in, including one real test lead of each kind, then delete the test leads in your dashboard.
- Open Google Search Console, add greha.in, and submit `https://greha.in/sitemap.xml`.
- Changes you push to GitHub's `main` branch deploy automatically.

## If something goes wrong
- Photos missing: the Supabase address in the environment variables is wrong or missing. Fix it and click **Redeploy**. (The photo host is read from it at build time.)
- "Nothing to show" everywhere: check the variables, and that properties are switched on in your dashboard.
- Forms say they could not send: look at **Vercel → Logs**. The log shows an error code only, never a phone number.
