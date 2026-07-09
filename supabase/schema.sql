-- ============================================================
-- Study Notes Hub — Supabase Schema
-- Run this in your Supabase SQL Editor (Dashboard > SQL)
-- ============================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─── Subjects ───
CREATE TABLE IF NOT EXISTS subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  icon TEXT DEFAULT 'book',
  color TEXT DEFAULT '#6366f1',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ─── Notes (uploaded files) ───
CREATE TABLE IF NOT EXISTS notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  file_extension TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size BIGINT,
  mime_type TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ─── Newsletter Posts ───
CREATE TABLE IF NOT EXISTS newsletter_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  published_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ─── References (videos, shorts, external links) ───
CREATE TABLE IF NOT EXISTS study_references (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('video', 'short', 'link')),
  url TEXT NOT NULL,
  embed_code TEXT,
  thumbnail_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ─── Indexes ───
CREATE INDEX IF NOT EXISTS idx_notes_subject ON notes(subject_id);
CREATE INDEX IF NOT EXISTS idx_notes_extension ON notes(file_extension);
CREATE INDEX IF NOT EXISTS idx_references_subject ON study_references(subject_id);
CREATE INDEX IF NOT EXISTS idx_references_type ON study_references(type);
CREATE INDEX IF NOT EXISTS idx_newsletter_date ON newsletter_posts(published_date DESC);
CREATE INDEX IF NOT EXISTS idx_subjects_slug ON subjects(slug);

-- ─── Row-Level Security ───
-- Public read access for all tables (no auth needed for reading)
-- Writes are protected at the API level (admin session cookie check)

ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_references ENABLE ROW LEVEL SECURITY;

-- Public read policies
CREATE POLICY "Public read subjects" ON subjects FOR SELECT USING (true);
CREATE POLICY "Public read notes" ON notes FOR SELECT USING (true);
CREATE POLICY "Public read newsletter" ON newsletter_posts FOR SELECT USING (true);
CREATE POLICY "Public read references" ON study_references FOR SELECT USING (true);

-- Service role can do everything (used by API routes with service key)
CREATE POLICY "Service role full access subjects" ON subjects FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Service role full access notes" ON notes FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Service role full access newsletter" ON newsletter_posts FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Service role full access references" ON study_references FOR ALL USING (true) WITH CHECK (true);

-- ─── Storage Bucket ───
-- Create a 'notes' bucket for file uploads
-- Run this separately or via Supabase Dashboard > Storage
-- INSERT INTO storage.buckets (id, name, public) VALUES ('notes', 'notes', true);

-- ─── Updated_at trigger function ───
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to all tables
CREATE TRIGGER update_subjects_updated_at BEFORE UPDATE ON subjects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_notes_updated_at BEFORE UPDATE ON notes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_newsletter_updated_at BEFORE UPDATE ON newsletter_posts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_references_updated_at BEFORE UPDATE ON study_references
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
