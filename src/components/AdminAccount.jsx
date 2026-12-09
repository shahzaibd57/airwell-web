"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Save } from 'lucide-react';
import { api } from '@/lib/client';

export default function AdminAccount({ initialEmail }) {
  const [savedEmail, setSavedEmail] = useState(initialEmail);
  const [email, setEmail] = useState(initialEmail);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const router = useRouter();
  const hasChanges = email.trim().toLowerCase() !== savedEmail || Boolean(newPassword);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setError('');
    setSuccess('');
    if (newPassword !== confirmPassword) {
      setError('The new passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      const result = await api('/api/admin/account', {
        method: 'PATCH',
        body: { newEmail: email, currentPassword, newPassword, confirmPassword }
      });
      setEmail(result.email);
      setSavedEmail(result.email);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setSuccess(result.message);
      router.refresh();
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return <>
    <div className="admin-heading"><div><span className="eyebrow">Your administrator account</span><h1>Account & security</h1><p>Change your login email or password. Public business contact details remain separate in Settings.</p></div><ShieldCheck size={32}/></div>
    <form className="admin-editor form-stack admin-account-form" onSubmit={submit}>
      <h2>Login details</h2>
      <label>Login email<input name="newEmail" type="email" required maxLength={254} autoComplete="username" value={email} onChange={event => setEmail(event.target.value)}/></label>
      <label>Current password<input name="currentPassword" type="password" required maxLength={72} autoComplete="current-password" value={currentPassword} onChange={event => setCurrentPassword(event.target.value)}/></label>
      <div className="form-grid">
        <label>New password (optional)<input name="newPassword" type="password" minLength={12} maxLength={72} autoComplete="new-password" aria-describedby="account-password-help" value={newPassword} onChange={event => setNewPassword(event.target.value)}/></label>
        <label>Confirm new password<input name="confirmPassword" type="password" maxLength={72} autoComplete="new-password" required={Boolean(newPassword)} value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)}/></label>
      </div>
      <p className="hint" id="account-password-help">Use at least 12 characters, at most 72 UTF-8 bytes. Leave both new-password fields blank to change only your email.</p>
      <p className="notice">Saving changes keeps this browser signed in and signs out other sessions. Your public contact email, notification inbox and .env.local setup values are not changed.</p>
      {error && <p className="error" role="alert">{error}</p>}
      {success && <p className="notice" role="status">{success}</p>}
      <button className="btn btn-primary" type="submit" disabled={busy || !hasChanges || !currentPassword}><Save size={17}/>{busy ? 'Saving…' : 'Save login details'}</button>
    </form>
  </>;
}
