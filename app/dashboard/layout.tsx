import RequireAdmin from '@/components/RequireAdmin';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <RequireAdmin>
        <div className="flex">
          <Sidebar />
          <main className="flex-1 p-8">
            {children}
          </main>
        </div>
      </RequireAdmin>
    </div>
  );
}
