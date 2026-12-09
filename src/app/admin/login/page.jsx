import Link from 'next/link';
import { redirect } from 'next/navigation';
import { session } from '@/lib/auth';
import AdminLogin from '@/components/AdminLogin';
import Logo from '@/components/Logo';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Admin Sign In', robots: { index: false, follow: false } };

export default async function Page() {
  if (await session())
    redirect('/admin');
  return <main className="login-page">
    <div className="login-intro">
      <Logo />
      <span className="eyebrow">Management portal</span>
      <h1>Manage your cooling business.</h1>
      <p>Services, inventory, customer requests and orders, all in one place.</p>
      <Link href="/">← Back to website</Link>
    </div>
    <AdminLogin preview={!process.env.MONGODB_URI}/>
  </main>;
}
