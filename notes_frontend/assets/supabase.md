# Supabase Integration

This frontend uses Supabase for authentication and data storage.

Environment variables required:
- NG_APP_SUPABASE_URL: Supabase project REST URL (e.g., https://YOUR-PROJECT.supabase.co)
- NG_APP_SUPABASE_KEY: Supabase anon public key

Frontend integration:
- The Angular app reads NG_APP_SUPABASE_URL and NG_APP_SUPABASE_KEY at runtime/SSR via EnvService and initializes supabase-js v2 in SupabaseService.
- All auth flows are implemented with runtime-origin redirect handling for sign-up.

Email redirect:
- Sign-up uses `emailRedirectTo` with the site origin determined at runtime. Ensure your Supabase project has these Redirect URLs allowlisted:
  - http://localhost:3000/**
  - https://YOUR-PRODUCTION-DOMAIN/**
  Set Site URL to your primary domain in Authentication > URL Configuration.

Database objects provisioned:
- Schema: public
- Table: public.notes
  - id: uuid primary key default gen_random_uuid()
  - user_id: uuid not null
  - title: text nullable
  - content: text nullable
  - folder: text nullable
  - created_at: timestamptz not null default now()
  - updated_at: timestamptz not null default now()

Row Level Security:
- RLS is enabled on public.notes.
- Policies created (idempotent):
  - user_can_access_own_notes_select: for select using (auth.uid() = user_id)
  - user_can_access_own_notes_insert: for insert with check (auth.uid() = user_id)
  - user_can_access_own_notes_update: for update using (auth.uid() = user_id) with check (auth.uid() = user_id)
  - user_can_access_own_notes_delete: for delete using (auth.uid() = user_id)

Triggers and functions:
- Function public.set_updated_at(): sets NEW.updated_at = now()
- Trigger trg_set_updated_at on public.notes BEFORE UPDATE FOR EACH ROW executes public.set_updated_at()

Operational notes:
- The frontend sets user_id on inserts and constrains updates/deletes by id and user_id.
- The service selects by user_id and orders by updated_at desc.
- Ensure authenticated users are required for CRUD operations—anonymous access is blocked by RLS.

Local development:
1) Export environment variables before running the app:
   export NG_APP_SUPABASE_URL="https://YOUR-PROJECT.supabase.co"
   export NG_APP_SUPABASE_KEY="YOUR_PUBLIC_ANON_KEY"

2) Start the app:
   npm start
   # App runs at http://localhost:3000/

Production checklist:
- Set environment variables in your hosting platform for the Angular SSR server:
  - NG_APP_SUPABASE_URL
  - NG_APP_SUPABASE_KEY
- In Supabase Dashboard:
  - Authentication > URL Configuration:
    - Site URL: https://YOUR-PRODUCTION-DOMAIN/
    - Redirect URLs: add both http://localhost:3000/** and https://YOUR-PRODUCTION-DOMAIN/**
  - (Optional) Authentication > Email Templates: customize the verification email; the frontend expects standard email link handling.

Security reminder:
- Only use the anon public key in the frontend.
- Never commit service role keys to the repository.

Change history:
- [Applied by automation] Created table public.notes, enabled RLS, added owner-based CRUD policies, and installed updated_at trigger.
