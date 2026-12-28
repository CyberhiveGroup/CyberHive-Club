'use client';

import { useState, type FormEvent } from 'react';
import { useAuth, useSignIn } from '@clerk/nextjs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

function adminDestination() {
  const location = window.location;
  const requested = new URLSearchParams(location.search).get('redirect_url');
  if (!requested?.startsWith('/admin')) return '/admin';

  const destination = new URL(requested, location.origin);
  const isAdmin = destination.pathname === '/admin' || destination.pathname.startsWith('/admin/');
  return destination.origin === location.origin && isAdmin
    ? destination.pathname + destination.search
    : '/admin';
}

export function AdminSignInForm() {
  const { isLoaded } = useAuth();
  const { signIn } = useSignIn();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isLoaded || !signIn || isSubmitting) return;

    const fields = new FormData(event.currentTarget);
    const emailAddress = String(fields.get('email') ?? '').trim();
    const password = String(fields.get('password') ?? '');
    if (!emailAddress || !password) return;

    setMessage('');
    setIsSubmitting(true);
    try {
      const { error } = await signIn.password({ emailAddress, password });
      if (error) {
        setMessage('Check your email and password, then try again.');
        return;
      }
      if (signIn.status !== 'complete') {
        setMessage('This account needs additional setup. Contact a CyberHive administrator.');
        return;
      }

      const result = await signIn.finalize({
        navigate: ({ session, decorateUrl }) => {
          if (session?.currentTask) {
            setMessage('This account needs additional setup. Contact a CyberHive administrator.');
            return;
          }
          window.location.assign(decorateUrl(adminDestination()));
        },
      });
      if (result.error) setMessage('Could not complete sign-in. Try again.');
    } catch {
      setMessage('Could not complete sign-in. Try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form method="post" onSubmit={submit} className="w-full max-w-sm rounded-lg border bg-card p-6 text-left">
      <fieldset disabled={!isLoaded || !signIn || isSubmitting} className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="admin-email" className="text-sm font-medium">Email</label>
          <Input id="admin-email" name="email" type="email" autoComplete="username" required />
        </div>
        <div className="space-y-2">
          <label htmlFor="admin-password" className="text-sm font-medium">Password</label>
          <Input id="admin-password" name="password" type="password" autoComplete="current-password" required />
        </div>
        {message && <p role="alert" className="text-sm text-muted-foreground">{message}</p>}
        <Button type="submit" className="w-full">
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </Button>
      </fieldset>
    </form>
  );
}
