'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import type { News, School } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';

interface NewsFormProps {
  news?: News | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: NewsFormData) => Promise<void>;
  userId: string;
}

export interface NewsFormData {
  title: string;
  content: string;
  category: string;
  image_url: string;
  target_schools: string[];
  published_at: string | null;
  created_by: string;
}

export default function NewsForm({ news, open, onOpenChange, onSubmit, userId }: NewsFormProps) {
  const [title, setTitle] = useState(news?.title || '');
  const [content, setContent] = useState(news?.content || '');
  const [category, setCategory] = useState(news?.category || '');
  const [imageUrl, setImageUrl] = useState(news?.image_url || '');
  const [targetSchools, setTargetSchools] = useState<string[]>(news?.target_schools || []);
  const [isPublished, setIsPublished] = useState(!!news?.published_at);
  const [loading, setLoading] = useState(false);
  const [schools, setSchools] = useState<School[]>([]);

  useEffect(() => {
    if (open) {
      fetchSchools();
    }
  }, [open]);

  useEffect(() => {
    if (news) {
      setTitle(news.title);
      setContent(news.content);
      setCategory(news.category || '');
      setImageUrl(news.image_url || '');
      setTargetSchools(news.target_schools || []);
      setIsPublished(!!news.published_at);
    } else {
      setTitle('');
      setContent('');
      setCategory('');
      setImageUrl('');
      setTargetSchools([]);
      setIsPublished(false);
    }
  }, [news]);

  const fetchSchools = async () => {
    const { data } = await supabase.from('schools').select('*').order('name');
    if (data) setSchools(data);
  };

  const toggleSchool = (schoolId: string) => {
    setTargetSchools((prev) =>
      prev.includes(schoolId)
        ? prev.filter((id) => id !== schoolId)
        : [...prev, schoolId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await onSubmit({
        title,
        content,
        category: category || '',
        image_url: imageUrl || '',
        target_schools: targetSchools,
        published_at: isPublished ? new Date().toISOString() : null,
        created_by: userId,
      });
      onOpenChange(false);
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{news ? 'Edit Berita' : 'Tambah Berita'}</DialogTitle>
          <DialogDescription>
            {news ? 'Ubah informasi berita' : 'Buat berita baru untuk dipublikasikan'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title">Judul Berita</Label>
              <Input
                id="title"
                placeholder="Masukkan judul berita"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Kategori</Label>
              <Input
                id="category"
                placeholder="Contoh: Pengumuman, Kegiatan, Info"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="image_url">URL Gambar</Label>
              <Input
                id="image_url"
                type="url"
                placeholder="https://example.com/image.jpg"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">Isi Berita</Label>
              <Textarea
                id="content"
                placeholder="Tulis isi berita di sini (mendukung Markdown)..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
                disabled={loading}
                rows={8}
                className="font-mono text-sm"
              />
              <p className="text-xs text-slate-500">Mendukung format Markdown</p>
            </div>

            <div className="space-y-2">
              <Label>Target Sekolah</Label>
              <div className="border rounded-lg p-4 space-y-3 max-h-48 overflow-y-auto">
                {schools.length === 0 ? (
                  <p className="text-sm text-slate-500">Belum ada sekolah terdaftar</p>
                ) : (
                  schools.map((school) => (
                    <div key={school.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={school.id}
                        checked={targetSchools.includes(school.id)}
                        onCheckedChange={() => toggleSchool(school.id)}
                        disabled={loading}
                      />
                      <label
                        htmlFor={school.id}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                      >
                        {school.name}
                      </label>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="published"
                checked={isPublished}
                onCheckedChange={(checked) => setIsPublished(checked as boolean)}
                disabled={loading}
              />
              <label
                htmlFor="published"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
              >
                Publikasikan berita
              </label>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              Batal
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Menyimpan...' : 'Simpan'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
