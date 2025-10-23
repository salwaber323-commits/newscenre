-- News Center schema and RLS policies
-- Create tables: schools, news
-- Enforce admin-only writes via app_metadata.role = 'admin'

-- Helpers
create extension if not exists pgcrypto;

-- Tables
create table if not exists public.schools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  domain text not null unique,
  api_key text not null unique default encode(gen_random_bytes(16), 'hex'),
  created_at timestamptz not null default now()
);

create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  category text null,
  image_url text null,
  target_schools uuid[] null,
  published_at timestamptz null,
  created_by uuid null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Trigger to keep updated_at fresh
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_news_updated_at on public.news;
create trigger trg_news_updated_at
before update on public.news
for each row
execute function public.set_updated_at();

-- RLS
alter table public.schools enable row level security;
alter table public.news enable row level security;

-- Utility expression to check admin role from JWT app_metadata.role
-- We inline the expression in policies to avoid extra functions:
-- ((current_setting('request.jwt.claims', true)::jsonb -> 'app_metadata' ->> 'role') = 'admin')

-- Policies for schools (admin only for all operations)
drop policy if exists schools_admin_select on public.schools;
drop policy if exists schools_admin_insert on public.schools;
drop policy if exists schools_admin_update on public.schools;
drop policy if exists schools_admin_delete on public.schools;

create policy schools_admin_select on public.schools
for select
to authenticated
using (
  (current_setting('request.jwt.claims', true)::jsonb -> 'app_metadata' ->> 'role') = 'admin'
);

create policy schools_admin_insert on public.schools
for insert
to authenticated
with check (
  (current_setting('request.jwt.claims', true)::jsonb -> 'app_metadata' ->> 'role') = 'admin'
);

create policy schools_admin_update on public.schools
for update
to authenticated
using (
  (current_setting('request.jwt.claims', true)::jsonb -> 'app_metadata' ->> 'role') = 'admin'
)
with check (
  (current_setting('request.jwt.claims', true)::jsonb -> 'app_metadata' ->> 'role') = 'admin'
);

create policy schools_admin_delete on public.schools
for delete
to authenticated
using (
  (current_setting('request.jwt.claims', true)::jsonb -> 'app_metadata' ->> 'role') = 'admin'
);

-- Policies for news
drop policy if exists news_public_read_published on public.news;
drop policy if exists news_admin_select_all on public.news;
drop policy if exists news_admin_insert on public.news;
drop policy if exists news_admin_update on public.news;
drop policy if exists news_admin_delete on public.news;

-- Public can read only published news
create policy news_public_read_published on public.news
for select
to anon, authenticated
using (
  published_at is not null
);

-- Admins can read everything
create policy news_admin_select_all on public.news
for select
to authenticated
using (
  (current_setting('request.jwt.claims', true)::jsonb -> 'app_metadata' ->> 'role') = 'admin'
);

-- Admins can write
create policy news_admin_insert on public.news
for insert
to authenticated
with check (
  (current_setting('request.jwt.claims', true)::jsonb -> 'app_metadata' ->> 'role') = 'admin'
);

create policy news_admin_update on public.news
for update
to authenticated
using (
  (current_setting('request.jwt.claims', true)::jsonb -> 'app_metadata' ->> 'role') = 'admin'
)
with check (
  (current_setting('request.jwt.claims', true)::jsonb -> 'app_metadata' ->> 'role') = 'admin'
);

create policy news_admin_delete on public.news
for delete
to authenticated
using (
  (current_setting('request.jwt.claims', true)::jsonb -> 'app_metadata' ->> 'role') = 'admin'
);

-- Indexes for performance
create index if not exists idx_news_published_at on public.news (published_at desc);
create index if not exists idx_news_category on public.news (category);

/*
  # News Center Database Schema

  ## Overview
  Membuat struktur database untuk aplikasi Pusat Manajemen Berita dengan autentikasi admin,
  manajemen sekolah, dan sistem berita yang dapat di-filter berdasarkan target sekolah.

  ## Tables Created

  ### 1. schools
  Tabel untuk menyimpan data sekolah/LMS yang terdaftar
  - `id` (uuid, primary key) - ID unik sekolah
  - `name` (text) - Nama sekolah/LMS
  - `domain` (text, unique) - Domain/alamat LMS
  - `api_key` (text, unique) - API key untuk autentikasi API publik
  - `created_at` (timestamptz) - Waktu pembuatan record

  ### 2. news
  Tabel untuk menyimpan berita yang dikelola admin
  - `id` (uuid, primary key) - ID unik berita
  - `title` (text) - Judul berita
  - `content` (text) - Isi berita (support Markdown)
  - `category` (text, nullable) - Kategori berita
  - `image_url` (text, nullable) - URL gambar thumbnail
  - `target_schools` (uuid[], nullable) - Array ID sekolah yang menjadi target
  - `published_at` (timestamptz, nullable) - Waktu publikasi (null = draft)
  - `created_by` (uuid) - ID admin yang membuat berita
  - `created_at` (timestamptz) - Waktu pembuatan
  - `updated_at` (timestamptz) - Waktu update terakhir

  ## Security (RLS Policies)

  ### schools table:
  - Authenticated users dapat membaca semua data sekolah
  - Authenticated users dapat membuat, update, dan delete data sekolah
  
  ### news table:
  - Public dapat membaca berita yang sudah dipublikasi (published_at IS NOT NULL)
  - Authenticated users dapat membaca semua berita (termasuk draft)
  - Authenticated users dapat membuat, update, dan delete berita

  ## Notes
  1. API key untuk sekolah di-generate secara otomatis menggunakan gen_random_uuid()
  2. Semua tabel menggunakan uuid sebagai primary key
  3. RLS diaktifkan untuk keamanan data
  4. Index ditambahkan untuk optimasi query
*/

-- Create schools table
CREATE TABLE IF NOT EXISTS schools (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  domain text UNIQUE NOT NULL,
  api_key text UNIQUE DEFAULT gen_random_uuid()::text,
  created_at timestamptz DEFAULT now()
);

-- Create news table
CREATE TABLE IF NOT EXISTS news (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  category text,
  image_url text,
  target_schools uuid[],
  published_at timestamptz,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_news_published_at ON news(published_at DESC) WHERE published_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_news_category ON news(category);
CREATE INDEX IF NOT EXISTS idx_news_target_schools ON news USING GIN(target_schools);
CREATE INDEX IF NOT EXISTS idx_schools_api_key ON schools(api_key);

-- Enable Row Level Security
ALTER TABLE schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE news ENABLE ROW LEVEL SECURITY;

-- RLS Policies for schools table

-- Authenticated users can read all schools
CREATE POLICY "Authenticated users can read schools"
  ON schools
  FOR SELECT
  TO authenticated
  USING (true);

-- Authenticated users can insert schools
CREATE POLICY "Authenticated users can insert schools"
  ON schools
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Authenticated users can update schools
CREATE POLICY "Authenticated users can update schools"
  ON schools
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Authenticated users can delete schools
CREATE POLICY "Authenticated users can delete schools"
  ON schools
  FOR DELETE
  TO authenticated
  USING (true);

-- RLS Policies for news table

-- Public can read published news
CREATE POLICY "Public can read published news"
  ON news
  FOR SELECT
  TO anon
  USING (published_at IS NOT NULL);

-- Authenticated users can read all news
CREATE POLICY "Authenticated users can read all news"
  ON news
  FOR SELECT
  TO authenticated
  USING (true);

-- Authenticated users can insert news
CREATE POLICY "Authenticated users can insert news"
  ON news
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = created_by);

-- Authenticated users can update news
CREATE POLICY "Authenticated users can update news"
  ON news
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Authenticated users can delete news
CREATE POLICY "Authenticated users can delete news"
  ON news
  FOR DELETE
  TO authenticated
  USING (true);

-- Create function to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for news table
DROP TRIGGER IF EXISTS update_news_updated_at ON news;
CREATE TRIGGER update_news_updated_at
  BEFORE UPDATE ON news
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();