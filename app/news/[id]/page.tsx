import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import type { News, School } from '@/lib/supabase';
import { Calendar, Tag, ArrowLeft, School as SchoolIcon } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import MarkdownRenderer from '@/components/MarkdownRenderer';

interface PageProps {
  params: {
    id: string;
  };
}

async function getNewsById(id: string): Promise<News | null> {
  const { data, error } = await supabase
    .from('news')
    .select('*')
    .eq('id', id)
    .not('published_at', 'is', null)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return data;
}

async function getSchoolsByIds(ids: string[]): Promise<School[]> {
  if (!ids || ids.length === 0) return [];

  const { data, error } = await supabase
    .from('schools')
    .select('*')
    .in('id', ids);

  if (error) {
    console.error('Error fetching schools:', error);
    return [];
  }

  return data || [];
}

export async function generateMetadata({ params }: PageProps) {
  const news = await getNewsById(params.id);

  if (!news) {
    return {
      title: 'Berita Tidak Ditemukan',
    };
  }

  return {
    title: `${news.title} - Pusat Manajemen Berita`,
    description: news.content.substring(0, 160),
  };
}

export default async function NewsDetailPage({ params }: PageProps) {
  const news = await getNewsById(params.id);

  if (!news) {
    notFound();
  }

  const schools = await getSchoolsByIds(news.target_schools || []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <header className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <Link
            href="/news"
            className="inline-flex items-center gap-2 text-slate-600 hover:text-blue-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Daftar Berita
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <article className="max-w-4xl mx-auto">
          {news.image_url && (
            <div className="relative w-full h-96 rounded-xl overflow-hidden mb-8 shadow-lg">
              <img
                src={news.image_url}
                alt={news.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="bg-white rounded-xl shadow-sm p-8 md:p-12">
            <div className="flex flex-wrap items-center gap-3 mb-6">
              {news.category && (
                <Badge variant="secondary" className="text-sm">
                  <Tag className="w-3 h-3 mr-1" />
                  {news.category}
                </Badge>
              )}
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Calendar className="w-4 h-4" />
                {news.published_at && formatDate(news.published_at)}
              </div>
            </div>

            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-8 leading-tight">
              {news.title}
            </h1>

            {schools.length > 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
                <div className="flex items-start gap-2">
                  <SchoolIcon className="w-5 h-5 text-blue-600 mt-1" />
                  <div>
                    <p className="text-sm font-semibold text-blue-900 mb-2">
                      Berita ini ditujukan untuk:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {schools.map((school) => (
                        <Badge key={school.id} variant="outline" className="bg-white">
                          {school.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-8 text-lg">
              <MarkdownRenderer content={news.content} />
            </div>
          </div>

          <div className="mt-8 text-center">
            <Link
              href="/news"
              className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
            >
              <ArrowLeft className="w-4 h-4" />
              Lihat Berita Lainnya
            </Link>
          </div>
        </article>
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
