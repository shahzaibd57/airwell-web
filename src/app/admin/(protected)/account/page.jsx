import { redirect } from 'next/navigation';
import { session } from '@/lib/auth';
import AdminAccount from '@/components/AdminAccount';

export const metadata = { title: 'Account & Security' };

export default async function AccountPage() {
  const user = await session();
  if (!user) redirect('/admin/login');
  return <AdminAccount initialEmail={user.email}/>;
}
