'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { School } from '@/lib/supabase';

interface SchoolFormProps {
  school?: School | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: { name: string; domain: string }) => Promise<void>;
}

export default function SchoolForm({ school, open, onOpenChange, onSubmit }: SchoolFormProps) {
  const [name, setName] = useState(school?.name || '');
  const [domain, setDomain] = useState(school?.domain || '');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await onSubmit({ name, domain });
      setName('');
      setDomain('');
      onOpenChange(false);
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{school ? 'Edit Sekolah' : 'Tambah Sekolah'}</DialogTitle>
          <DialogDescription>
            {school
              ? 'Ubah informasi sekolah yang sudah terdaftar'
              : 'Tambahkan sekolah baru ke sistem'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nama Sekolah</Label>
              <Input
                id="name"
                placeholder="SD Negeri 1 Jakarta"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="domain">Domain LMS</Label>
              <Input
                id="domain"
                type="url"
                placeholder="https://lms.sekolah.sch.id"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                required
                disabled={loading}
              />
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
