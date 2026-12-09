import { redirect } from 'next/navigation';
import { session } from '@/lib/auth';
import AdminShell from '@/components/AdminShell';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Admin Portal', robots: { index: false, follow: false } };

export default async function Layout({ children }) {
  const user = await session();
  if (!user)
    redirect('/admin/login');
  return <AdminShell email={user.email}>{children}</AdminShell>;
}
