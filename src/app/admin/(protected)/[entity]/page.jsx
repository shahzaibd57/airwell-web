import { notFound, redirect } from 'next/navigation';
import AdminResource from '@/components/AdminResource';
import { session } from '@/lib/auth';

export default async function Page({ params }) {
  if (!await session())
    redirect('/admin/login');
  const { entity } = await params;
  if (![
    'services',
    'products',
    'categories',
    'leads',
    'orders',
    'reviews',
    'settings',
    'audit'
  ].includes(entity))
    notFound();
  return <AdminResource key={entity} entity={entity}/>;
}
