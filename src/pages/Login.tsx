import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowRightIcon } from 'lucide-react';
import { ApiError } from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import { ROLE_META } from '../utils/categories';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { Field, Input } from '../components/ui/Field';

const DEMO_ACCOUNTS = [
{
  label: 'Student',
  email: 'arjun@student.dypcoe.ac.in',
  detail: 'Arjun Patil · DYPCOE · has two overlapping registrations'
},
{
  label: 'Organizer',
  email: 'rahul@dypcoe.ac.in',
  detail: 'Rahul Deshpande · runs HackNight and the cricket semi-final'
},
{
  label: 'Admin',
  email: 'admin@eventsync.pune',
  detail: 'Platform-wide statistics and user management'
}];


export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as {from?: string;} | null)?.from;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}`);
      navigate(from ?? ROLE_META[user.role].home, { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const useDemo = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('password123');
    setError(null);
  };

  return (
    <main className="mx-auto grid w-full max-w-6xl items-start gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_0.9fr] lg:gap-16 lg:py-20 lg:px-8">
      <section className="rounded-2xl border border-ink-200 bg-white p-6 shadow-card sm:p-8">
        <h1 className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
          Sign in to EventSync
        </h1>
        <p className="mt-2 text-sm text-ink-500">
          New here?{' '}
          <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700">
            Create an account
          </Link>
        </p>

        {error &&
        <Alert tone="danger" title={error} className="mt-6">
            Check the address and password, or use one of the demo accounts.
          </Alert>
        }

        <form className="mt-6 space-y-5" onSubmit={submit} noValidate>
          <Field label="College email" htmlFor="email" required>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@student.dypcoe.ac.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required />
            
          </Field>
          <Field label="Password" htmlFor="password" required>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required />
            
          </Field>
          <Button type="submit" size="lg" className="w-full" loading={submitting}>
            Sign in <ArrowRightIcon className="h-4 w-4" />
          </Button>
        </form>
      </section>

      <section>
        <h2 className="text-sm font-bold uppercase tracking-wide text-ink-500">Demo accounts</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-700">
          Every seeded account uses the password <strong>password123</strong>. Pick one to fill the
          form.
        </p>
        <ul className="mt-4 space-y-3">
          {DEMO_ACCOUNTS.map((account) =>
          <li key={account.email}>
              <button
              type="button"
              onClick={() => useDemo(account.email)}
              className="w-full rounded-xl border border-ink-200 bg-white p-4 text-left transition-colors duration-150 ease-emphasis hover:border-brand-600 hover:bg-brand-50">
              
                <span className="flex items-center justify-between gap-3">
                  <span className="text-sm font-bold text-ink-900">{account.label}</span>
                  <span className="text-xs font-semibold text-brand-600">Use this</span>
                </span>
                <span className="mt-1 block text-sm text-ink-700">{account.email}</span>
                <span className="mt-0.5 block text-xs text-ink-500">{account.detail}</span>
              </button>
            </li>
          )}
        </ul>
      </section>
    </main>);

}