import { supabase } from '@/lib/supabase';
import type { News } from '@/lib/supabase';
import NewsCard from '@/components/NewsCard';
import { Newspaper, Search } from 'lucide-react';
import Link from 'next/link';

export const metadata = {
  title: 'Berita - Pusat Manajemen Berita',
  description: 'Daftar berita terbaru dari berbagai sekolah',
};

async function getPublishedNews() {
  const { data, error } = await supabase
    .from('news')
    .select('*')
    .not('published_at', 'is', null)
    .order('published_at', { ascending: false });

  if (error) {
    console.error('Error fetching news:', error);
    return [];
  }

  return data || [];
}

export default async function NewsListPage() {
  const newsList = await getPublishedNews();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <header className="bg-white border-b shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/news" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <Newspaper className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">Pusat Berita</h1>
                <p className="text-xs text-slate-500">Informasi Terkini</p>
              </div>
            </Link>
            <Link
              href="/login"
              className="text-sm text-slate-600 hover:text-blue-600 transition-colors"
            >
              Login Admin
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              Berita Terbaru
            </h2>
            <p className="text-slate-600 text-lg">
              Informasi dan pengumuman dari berbagai sekolah
            </p>
          </div>

          {newsList.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Newspaper className="w-8 h-8 text-slate-400" />
              </div>
              <h3 className="text-xl font-semibold text-slate-700 mb-2">
                Belum Ada Berita
              </h3>
              <p className="text-slate-500">
                Belum ada berita yang dipublikasikan saat ini
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {newsList.map((news) => (
                <NewsCard key={news.id} news={news} />
              ))}
            </div>
          )}
        </div>
      </main>

      <footer className="bg-slate-900 text-white py-8 mt-20">
        <div className="container mx-auto px-4 text-center">
          <p className="text-slate-400">
            © {new Date().getFullYear()} Pusat Manajemen Berita. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
