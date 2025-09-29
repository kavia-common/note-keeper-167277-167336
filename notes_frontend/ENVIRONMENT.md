# Environment Configuration

The app expects the following environment variables to be available at runtime/build time:

- NG_APP_SUPABASE_URL: Supabase project REST URL (e.g., https://xyzcompany.supabase.co)
- NG_APP_SUPABASE_KEY: Supabase anon public key

Instructions:
- For local development, export these before `ng serve`:

```bash
export NG_APP_SUPABASE_URL="https://YOUR-PROJECT.supabase.co"
export NG_APP_SUPABASE_KEY="YOUR_PUBLIC_ANON_KEY"
```

- In deployment, set them in the environment where the Angular server (SSR) runs.

Schema required in Supabase:
- Table: notes
  - id: uuid (primary key, default: gen_random_uuid())
  - user_id: uuid (not null)
  - title: text
  - content: text
  - folder: text (nullable)
  - created_at: timestamp with time zone (default now())
  - updated_at: timestamp with time zone (default now())

RLS policies recommended:
- Enable RLS
- Policy: `user_can_access_own_notes`
  - For select/update/delete/insert: `using (auth.uid() = user_id)` and `with check (auth.uid() = user_id)`
