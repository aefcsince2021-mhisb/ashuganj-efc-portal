# Ashuganj eFootball Community — Official Web + PWA Portal

## VS Code -> Supabase -> GitHub -> Vercel Setup (5 Minutes)

### 1. Open in VS Code & Install
```bash
npm install
```

### 2. Configure Supabase
1. Create a Supabase project.
2. Open **SQL Editor -> New Query**, paste the entire `supabase/schema.sql`, and click **Run**.
3. Copy `.env.example` to `.env.local` and paste your `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. In Supabase Dashboard -> **Authentication -> URL Configuration -> Redirect URLs**, add:
   - `http://localhost:3000/auth/callback`
   - `https://YOUR-VERCEL-DOMAIN.vercel.app/auth/callback`

### 3. Run Locally
```bash
npm run dev
```

### 4. Make Yourself Admin
Sign up through the app first, then run this once in Supabase SQL Editor:
```sql
update public.profiles
set role = 'admin', title_badge = 'Club Admin'
where email = 'YOUR_GMAIL@gmail.com';
```

### 5. Deploy to GitHub & Vercel
1. Push this folder to GitHub (`.env.local` is safely ignored by `.gitignore`).
2. Import the repo in Vercel and add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel Environment Variables.
3. Click **Deploy**!
