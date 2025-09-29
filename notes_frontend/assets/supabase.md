# Supabase Integration

This frontend uses Supabase for authentication and data storage.

Environment variables:
- NG_APP_SUPABASE_URL
- NG_APP_SUPABASE_KEY

Email redirect:
- Sign-up uses `emailRedirectTo` with the site origin determined at runtime.

Tables:
- notes (id uuid pk, user_id uuid, title text, content text, folder text nullable, created_at timestamptz default now(), updated_at timestamptz default now())

RLS Policies:
- Enable RLS.
- using: `auth.uid() = user_id`
- with check: `auth.uid() = user_id`
