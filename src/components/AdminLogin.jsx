"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LockKeyhole } from 'lucide-react';
import { api } from '@/lib/client';

export default function AdminLogin({ preview }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('/api/auth/login', { method: 'POST', body: Object.fromEntries(new FormData(e.currentTarget)) });
      router.replace('/admin');
      router.refresh();
    }
catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }
  return <form className="login-card form-stack" method="post" action="/api/auth/login" onSubmit={submit}>
    <LockKeyhole size={35}/>
    <h2>Welcome back</h2>
    <p>Sign in using the administrator account created by the seed script.</p>
    <noscript><p className="error">JavaScript is required to sign in. Please enable it and reload this page.</p></noscript>
    <label>Email address<input name="email" type="email" required autoComplete="username"/></label>
    <label>Password<input name="password" type="password" required autoComplete="current-password"/></label>
    {preview && <p className="hint">Database not configured. Complete the README setup first.</p>}
    {error && <p className="error" role="alert">{error}</p>}
    <button className="btn btn-primary full" disabled={busy || preview}>
      {busy ? 'Signing in…' : 'Sign in'}
    </button>
  </form>;
}
