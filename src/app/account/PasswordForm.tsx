'use client';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';

export default function PasswordForm({ mode }: { mode: 'request' | 'reset' }) {
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  useEffect(() => { if (mode === 'reset') setToken(window.location.hash.slice(1)); }, [mode]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setError(''); setMessage('');
    if (mode === 'reset' && fields.get('password') !== fields.get('confirm')) { setError('Passwords do not match.'); return; }
    setBusy(true);
    try {
      const response = await fetch('/api/customer/password', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: mode, email: fields.get('email'), password: fields.get('password'), token }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Request failed.');
      setMessage(result.message); setDone(true);
      if (mode === 'reset') window.history.replaceState(null, '', window.location.pathname);
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }

  return (
    <main className="customer-account">
      <section className="account-card account-login">
        <h1>{mode === 'request' ? 'Forgot password?' : 'Choose a new password'}</h1>
        {error && <p role="alert" className="account-error">{error}</p>}
        {message && <p role="status">{message}</p>}
        {!done && <form onSubmit={submit}>
          {mode === 'request' ? <label>Email<input name="email" type="email" autoComplete="email" maxLength={254} required /></label> : <>
            <label>New password<input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required /></label>
            <label>Confirm password<input name="confirm" type="password" autoComplete="new-password" minLength={12} maxLength={128} required /></label>
            {!/^[a-f0-9]{64}$/.test(token) && <p>Open the reset link from your email.</p>}
          </>}
          <button className="primary" disabled={busy || (mode === 'reset' && !/^[a-f0-9]{64}$/.test(token))}>{busy ? 'Please wait…' : mode === 'request' ? 'Send reset link' : 'Reset password'}</button>
        </form>}
        <a href="/account">Back to sign in</a>
      </section>
    </main>
  );
}
