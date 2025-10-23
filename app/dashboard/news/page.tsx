'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { getUser } from '@/lib/auth';
import type { News } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Pencil, Trash2, Eye } from 'lucide-react';
import NewsForm, { NewsFormData } from '@/components/NewsForm';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';

export default function NewsPage() {
  const [news, setNews] = useState<News[]>([]);
  const [filteredNews, setFilteredNews] = useState<News[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [selectedNews, setSelectedNews] = useState<News | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [newsToDelete, setNewsToDelete] = useState<News | null>(null);
  const [userId, setUserId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    initUser();
    fetchNews();
  }, []);

  useEffect(() => {
    filterNews();
  }, [searchQuery, categoryFilter, news]);

  const initUser = async () => {
    const { user } = await getUser();
    if (user) setUserId(user.id);
  };

  const fetchNews = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('news')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching news:', error);
      toast({
        title: 'Error',
        description: 'Gagal memuat data berita',
        variant: 'destructive',
      });
    } else {
      setNews(data || []);
    }
    setLoading(false);
  };

  const filterNews = () => {
    let filtered = news;

    if (searchQuery) {
      filtered = filtered.filter((item) =>
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.content.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (categoryFilter) {
      filtered = filtered.filter((item) => item.category === categoryFilter);
    }

    setFilteredNews(filtered);
  };

  const categories = Array.from(new Set(news.map((item) => item.category).filter(Boolean)));

  const handleCreate = async (data: NewsFormData) => {
    const { error } = await supabase.from('news').insert([data]);

    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
      throw error;
    }

    toast({
      title: 'Berhasil',
      description: 'Berita berhasil ditambahkan',
    });
    fetchNews();
  };

  const handleUpdate = async (data: NewsFormData) => {
    if (!selectedNews) return;

    const { error } = await supabase
      .from('news')
      .update(data)
      .eq('id', selectedNews.id);

    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
      throw error;
    }

    toast({
      title: 'Berhasil',
      description: 'Berita berhasil diperbarui',
    });
    fetchNews();
    setSelectedNews(null);
  };

  const handleDelete = async () => {
    if (!newsToDelete) return;

    const { error } = await supabase
      .from('news')
      .delete()
      .eq('id', newsToDelete.id);

    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Berhasil',
        description: 'Berita berhasil dihapus',
      });
      fetchNews();
    }

    setDeleteDialogOpen(false);
    setNewsToDelete(null);
  };

  const openEditForm = (newsItem: News) => {
    setSelectedNews(newsItem);
    setFormOpen(true);
  };

  const openCreateForm = () => {
    setSelectedNews(null);
    setFormOpen(true);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Manajemen Berita</h1>
          <p className="text-slate-600 mt-1">Kelola berita untuk semua sekolah yang terdaftar</p>
        </div>
        <Button onClick={openCreateForm} className="gap-2">
          <Plus className="w-4 h-4" />
          Tambah Berita
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Daftar Berita</CardTitle>
              <CardDescription>Semua berita yang telah dibuat</CardDescription>
            </div>
          </div>
          <div className="flex gap-4 mt-4">
            <Input
              placeholder="Cari berita..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="max-w-sm"
            />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="border rounded-md px-3 py-2 text-sm"
            >
              <option value="">Semua Kategori</option>
              {categories.map((cat) => (
                <option key={cat} value={cat || ''}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-slate-500">Memuat data...</div>
          ) : filteredNews.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              {searchQuery || categoryFilter ? 'Tidak ada berita yang sesuai filter' : 'Belum ada berita'}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Judul</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Tanggal</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredNews.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium max-w-md">
                      <div className="truncate">{item.title}</div>
                    </TableCell>
                    <TableCell>
                      {item.category && (
                        <Badge variant="secondary">{item.category}</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {item.published_at ? (
                        <Badge className="bg-green-600">Dipublikasi</Badge>
                      ) : (
                        <Badge variant="outline">Draft</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">
                      {formatDate(item.created_at)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        {item.published_at && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => window.open(`/news/${item.id}`, '_blank')}
                            className="gap-2"
                          >
                            <Eye className="w-3 h-3" />
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openEditForm(item)}
                          className="gap-2"
                        >
                          <Pencil className="w-3 h-3" />
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => {
                            setNewsToDelete(item);
                            setDeleteDialogOpen(true);
                          }}
                          className="gap-2"
                        >
                          <Trash2 className="w-3 h-3" />
                          Hapus
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {userId && (
        <NewsForm
          news={selectedNews}
          open={formOpen}
          onOpenChange={setFormOpen}
          onSubmit={selectedNews ? handleUpdate : handleCreate}
          userId={userId}
        />
      )}

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Berita?</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus berita <strong>{newsToDelete?.title}</strong>?
              Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
