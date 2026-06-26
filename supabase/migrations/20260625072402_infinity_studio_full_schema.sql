/*
# Infinity Studio – Complete Schema

## Summary
Creates all 6 tables for the Infinity Studio eBay/Etsy education platform.

## Tables
1. courses – Training courses with title, price, duration, level, category, visibility
2. testimonials – Student testimonials with name, city, photo, quote, stars, visibility
3. articles – Blog articles with title, excerpt, content, image, date, category, visibility
4. faqs – FAQ items with question, answer, order_index
5. site_settings – Key-value store for hero text, stats, contact info, social links
6. section_visibility – Controls which homepage sections are shown/hidden

## Security
- RLS enabled on all tables
- Public (anon + authenticated) SELECT on all tables
- Only authenticated users can INSERT/UPDATE/DELETE (admin operations)

## Notes
- Single-admin platform — no user_id ownership
- Default section states: physical_incubator=OFF, in_the_media=OFF, upcoming_events=OFF, news_section=OFF, as_seen_on=ON, student_achievements=ON
*/

-- COURSES
CREATE TABLE IF NOT EXISTS courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  price numeric(10,2) NOT NULL DEFAULT 0,
  duration text NOT NULL DEFAULT '',
  level text NOT NULL DEFAULT 'Beginner',
  category text NOT NULL DEFAULT 'eBay',
  image_url text NOT NULL DEFAULT '',
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_select_courses" ON courses;
CREATE POLICY "public_select_courses" ON courses FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_insert_courses" ON courses;
CREATE POLICY "admin_insert_courses" ON courses FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admin_update_courses" ON courses;
CREATE POLICY "admin_update_courses" ON courses FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "admin_delete_courses" ON courses;
CREATE POLICY "admin_delete_courses" ON courses FOR DELETE TO authenticated USING (true);

-- TESTIMONIALS
CREATE TABLE IF NOT EXISTS testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  city text NOT NULL DEFAULT '',
  photo_url text NOT NULL DEFAULT '',
  quote text NOT NULL,
  stars integer NOT NULL DEFAULT 5 CHECK (stars BETWEEN 1 AND 5),
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_select_testimonials" ON testimonials;
CREATE POLICY "public_select_testimonials" ON testimonials FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_insert_testimonials" ON testimonials;
CREATE POLICY "admin_insert_testimonials" ON testimonials FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admin_update_testimonials" ON testimonials;
CREATE POLICY "admin_update_testimonials" ON testimonials FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "admin_delete_testimonials" ON testimonials;
CREATE POLICY "admin_delete_testimonials" ON testimonials FOR DELETE TO authenticated USING (true);

-- ARTICLES
CREATE TABLE IF NOT EXISTS articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  excerpt text NOT NULL DEFAULT '',
  content text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  date date NOT NULL DEFAULT CURRENT_DATE,
  category text NOT NULL DEFAULT 'eBay',
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_select_articles" ON articles;
CREATE POLICY "public_select_articles" ON articles FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_insert_articles" ON articles;
CREATE POLICY "admin_insert_articles" ON articles FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admin_update_articles" ON articles;
CREATE POLICY "admin_update_articles" ON articles FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "admin_delete_articles" ON articles;
CREATE POLICY "admin_delete_articles" ON articles FOR DELETE TO authenticated USING (true);

-- FAQS
CREATE TABLE IF NOT EXISTS faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  answer text NOT NULL,
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_select_faqs" ON faqs;
CREATE POLICY "public_select_faqs" ON faqs FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_insert_faqs" ON faqs;
CREATE POLICY "admin_insert_faqs" ON faqs FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admin_update_faqs" ON faqs;
CREATE POLICY "admin_update_faqs" ON faqs FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "admin_delete_faqs" ON faqs;
CREATE POLICY "admin_delete_faqs" ON faqs FOR DELETE TO authenticated USING (true);

-- SITE SETTINGS
CREATE TABLE IF NOT EXISTS site_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text UNIQUE NOT NULL,
  value text NOT NULL DEFAULT ''
);
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_select_site_settings" ON site_settings;
CREATE POLICY "public_select_site_settings" ON site_settings FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_insert_site_settings" ON site_settings;
CREATE POLICY "admin_insert_site_settings" ON site_settings FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admin_update_site_settings" ON site_settings;
CREATE POLICY "admin_update_site_settings" ON site_settings FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "admin_delete_site_settings" ON site_settings;
CREATE POLICY "admin_delete_site_settings" ON site_settings FOR DELETE TO authenticated USING (true);

-- SECTION VISIBILITY
CREATE TABLE IF NOT EXISTS section_visibility (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key text UNIQUE NOT NULL,
  is_visible boolean NOT NULL DEFAULT true
);
ALTER TABLE section_visibility ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_select_section_visibility" ON section_visibility;
CREATE POLICY "public_select_section_visibility" ON section_visibility FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_insert_section_visibility" ON section_visibility;
CREATE POLICY "admin_insert_section_visibility" ON section_visibility FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admin_update_section_visibility" ON section_visibility;
CREATE POLICY "admin_update_section_visibility" ON section_visibility FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "admin_delete_section_visibility" ON section_visibility;
CREATE POLICY "admin_delete_section_visibility" ON section_visibility FOR DELETE TO authenticated USING (true);
