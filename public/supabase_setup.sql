/* ==========================================================================
   Ras Mohammed (@rasmohammed1) — Supabase Database & Security Setup
   Per-Language Article Hub (Amharic 'am' + Afaan Oromo 'om')
   Run this entire script in your Supabase project's SQL Editor.
   Safe to re-run on existing installations.
   ========================================================================== */

-- 1. Create the articles table with strict per-language separation ('am' | 'om')
CREATE TABLE IF NOT EXISTS public.articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  language TEXT NOT NULL DEFAULT 'am' CHECK (language IN ('am', 'om')),
  title TEXT NOT NULL CHECK (char_length(trim(title)) > 0),
  category_id SMALLINT NOT NULL CHECK (category_id BETWEEN 1 AND 20),
  sub_category TEXT DEFAULT NULL,
  content TEXT NOT NULL CHECK (char_length(trim(content)) > 0),
  image_url TEXT DEFAULT NULL CHECK (
    image_url IS NULL
    OR image_url = ''
    OR image_url ~* '^https?://'
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Safe migration for existing tables created before the language column existed
ALTER TABLE public.articles
  ADD COLUMN IF NOT EXISTS language TEXT NOT NULL DEFAULT 'am';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'articles_language_check'
      AND conrelid = 'public.articles'::regclass
  ) THEN
    ALTER TABLE public.articles
      ADD CONSTRAINT articles_language_check
      CHECK (language IN ('am', 'om'));
  END IF;
END $$;

-- 3. Indexes for fast per-language category, sub-category, and chronological feeds
CREATE INDEX IF NOT EXISTS idx_articles_language_category_created
  ON public.articles (language, category_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_articles_language_created_desc
  ON public.articles (language, created_at DESC);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;

-- 5. Public read policy: anyone visiting the website can read published articles
DROP POLICY IF EXISTS "Public read articles" ON public.articles;
CREATE POLICY "Public read articles"
  ON public.articles
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- 6. Authenticated admin write/update/delete policies
-- IMPORTANT: In Supabase Dashboard -> Authentication -> Providers -> Email,
-- disable "Enable Sign Ups" (or uncomment the single-admin policies below)
-- so only your own admin account can log in and manage articles.

DROP POLICY IF EXISTS "Authenticated insert articles" ON public.articles;
CREATE POLICY "Authenticated insert articles"
  ON public.articles
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated update articles" ON public.articles;
CREATE POLICY "Authenticated update articles"
  ON public.articles
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated delete articles" ON public.articles;
CREATE POLICY "Authenticated delete articles"
  ON public.articles
  FOR DELETE
  TO authenticated
  USING (true);

-- Optional stricter single-admin policy template (uncomment & replace YOUR_ADMIN_EMAIL):
-- DROP POLICY IF EXISTS "Authenticated insert articles" ON public.articles;
-- CREATE POLICY "Admin insert articles" ON public.articles FOR INSERT TO authenticated
--   WITH CHECK ((auth.jwt() ->> 'email') = 'YOUR_ADMIN_EMAIL');
-- DROP POLICY IF EXISTS "Authenticated update articles" ON public.articles;
-- CREATE POLICY "Admin update articles" ON public.articles FOR UPDATE TO authenticated
--   USING ((auth.jwt() ->> 'email') = 'YOUR_ADMIN_EMAIL')
--   WITH CHECK ((auth.jwt() ->> 'email') = 'YOUR_ADMIN_EMAIL');
-- DROP POLICY IF EXISTS "Authenticated delete articles" ON public.articles;
-- CREATE POLICY "Admin delete articles" ON public.articles FOR DELETE TO authenticated
--   USING ((auth.jwt() ->> 'email') = 'YOUR_ADMIN_EMAIL');
