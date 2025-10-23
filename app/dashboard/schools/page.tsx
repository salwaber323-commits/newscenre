'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { School } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Copy, Pencil, Trash2, Check } from 'lucide-react';
import SchoolForm from '@/components/SchoolForm';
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

export default function SchoolsPage() {
  const [schools, setSchools] = useState<School[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [selectedSchool, setSelectedSchool] = useState<School | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [schoolToDelete, setSchoolToDelete] = useState<School | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchSchools();
  }, []);

  const fetchSchools = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('schools')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching schools:', error);
      toast({
        title: 'Error',
        description: 'Gagal memuat data sekolah',
        variant: 'destructive',
      });
    } else {
      setSchools(data || []);
    }
    setLoading(false);
  };

  const handleCreate = async (data: { name: string; domain: string }) => {
    const { error } = await supabase.from('schools').insert([data]);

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
      description: 'Sekolah berhasil ditambahkan',
    });
    fetchSchools();
  };

  const handleUpdate = async (data: { name: string; domain: string }) => {
    if (!selectedSchool) return;

    const { error } = await supabase
      .from('schools')
      .update(data)
      .eq('id', selectedSchool.id);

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
      description: 'Sekolah berhasil diperbarui',
    });
    fetchSchools();
    setSelectedSchool(null);
  };

  const handleDelete = async () => {
    if (!schoolToDelete) return;

    const { error } = await supabase
      .from('schools')
      .delete()
      .eq('id', schoolToDelete.id);

    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Berhasil',
        description: 'Sekolah berhasil dihapus',
      });
      fetchSchools();
    }

    setDeleteDialogOpen(false);
    setSchoolToDelete(null);
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast({
      title: 'Tersalin',
      description: 'API key berhasil disalin ke clipboard',
    });
    setTimeout(() => setCopiedId(null), 2000);
  };

  const openEditForm = (school: School) => {
    setSelectedSchool(school);
    setFormOpen(true);
  };

  const openCreateForm = () => {
    setSelectedSchool(null);
    setFormOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Manajemen Sekolah</h1>
          <p className="text-slate-600 mt-1">Kelola sekolah dan API key untuk integrasi LMS</p>
        </div>
        <Button onClick={openCreateForm} className="gap-2">
          <Plus className="w-4 h-4" />
          Tambah Sekolah
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Sekolah</CardTitle>
          <CardDescription>Sekolah yang terdaftar dalam sistem</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-slate-500">Memuat data...</div>
          ) : schools.length === 0 ? (
            <div className="text-center py-8 text-slate-500">Belum ada sekolah terdaftar</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama Sekolah</TableHead>
                  <TableHead>Domain</TableHead>
                  <TableHead>API Key</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {schools.map((school) => (
                  <TableRow key={school.id}>
                    <TableCell className="font-medium">{school.name}</TableCell>
                    <TableCell>
                      <a
                        href={school.domain}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        {school.domain}
                      </a>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <code className="text-xs bg-slate-100 px-2 py-1 rounded">
                          {school.api_key.substring(0, 12)}...
                        </code>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => copyToClipboard(school.api_key, school.id)}
                          className="h-7 w-7 p-0"
                        >
                          {copiedId === school.id ? (
                            <Check className="w-3 h-3 text-green-600" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openEditForm(school)}
                          className="gap-2"
                        >
                          <Pencil className="w-3 h-3" />
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => {
                            setSchoolToDelete(school);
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

      <SchoolForm
        school={selectedSchool}
        open={formOpen}
        onOpenChange={setFormOpen}
        onSubmit={selectedSchool ? handleUpdate : handleCreate}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Sekolah?</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus <strong>{schoolToDelete?.name}</strong>?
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
