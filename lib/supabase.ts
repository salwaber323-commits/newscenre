import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type School = {
  id: string;
  name: string;
  domain: string;
  api_key: string;
  created_at: string;
};

export type News = {
  id: string;
  title: string;
  content: string;
  category: string | null;
  image_url: string | null;
  target_schools: string[] | null;
  published_at: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};
