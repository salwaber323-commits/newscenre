'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { getUser, signOut } from '@/lib/auth';

type RequireAdminProps = {
  children: React.ReactNode;
};

export default function RequireAdmin({ children }: RequireAdminProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function verify() {
      const { user } = await getUser();
      if (!user) {
        await signOut();
        // Preserve intended destination for potential future use
        const returnTo = pathname ? `?returnTo=${encodeURIComponent(pathname)}` : '';
        router.replace(`/login${returnTo}`);
        if (!cancelled) setAuthorized(false);
      } else {
        if (!cancelled) setAuthorized(true);
      }
      if (!cancelled) setChecked(true);
    }
    verify();
    return () => {
      cancelled = true;
    };
  }, [router, pathname]);

  if (!checked) {
    return (
      <div className="p-8 text-slate-500">Memeriksa otorisasi...</div>
    );
  }

  if (!authorized) {
    return null;
  }

  return <>{children}</>;
}


