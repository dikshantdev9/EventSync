import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { GraduationCapIcon, MegaphoneIcon, ShieldIcon } from 'lucide-react';
import type { College, Role } from '../types';
import { api, ApiError } from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import { ROLE_META } from '../utils/categories';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { Field, Input, Select } from '../components/ui/Field';

const ROLE_CHOICES: Array<{value: Role;label: string;blurb: string;icon: React.ElementType;}> = [
{
  value: 'STUDENT',
  label: 'Student',
  blurb: 'Discover and register for events across Pune campuses.',
  icon: GraduationCapIcon
},
{
  value: 'ORGANIZER',
  label: 'Organizer',
  blurb: 'Publish events and reserve venues with conflict checks.',
  icon: MegaphoneIcon
},
{
  value: 'ADMIN',
  label: 'Admin',
  blurb: 'Oversee colleges, users and the full event calendar.',
  icon: ShieldIcon
}];


export function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [colleges, setColleges] = useState<College[]>([]);
  const [role, setRole] = useState<Role>('STUDENT');
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    collegeId: ''
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    void api.colleges.list().then(setColleges);
  }, []);

  const update = (key: keyof typeof form) => (
  event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
  setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setFieldErrors({});
    setSubmitting(true);
    try {
      const user = await register({
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone,
        role,
        collegeId: role === 'ADMIN' ? null : form.collegeId || null
      });
      toast.success('Account created', { description: `Signed in as ${ROLE_META[user.role].label}.` });
      navigate(ROLE_META[user.role].home, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        setFieldErrors(err.fields ?? {});
      } else {
        setError('Something went wrong. Try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 lg:py-20 lg:px-8">
      <h1 className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
        Create your EventSync account
      </h1>
      <p className="mt-2 text-sm text-ink-500">
        Already registered?{' '}
        <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
          Sign in
        </Link>
      </p>

      {error &&
      <Alert tone="danger" title={error} className="mt-6">
          Correct the highlighted fields and submit again.
        </Alert>
      }

      <form className="mt-8 space-y-8" onSubmit={submit} noValidate>
        <fieldset>
          <legend className="text-sm font-semibold text-ink-700">I am joining as</legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {ROLE_CHOICES.map(({ value, label, blurb, icon: Icon }) => {
              const active = role === value;
              return (
                <label
                  key={value}
                  className={`cursor-pointer rounded-xl border p-4 transition-colors duration-150 ease-emphasis ${
                  active ?
                  'border-brand-600 bg-brand-50' :
                  'border-ink-200 bg-white hover:border-ink-300'}`
                  }>
                  
                  <input
                    type="radio"
                    name="role"
                    value={value}
                    checked={active}
                    onChange={() => setRole(value)}
                    className="sr-only" />
                  
                  <Icon
                    className={`h-5 w-5 ${active ? 'text-brand-600' : 'text-ink-500'}`}
                    aria-hidden="true" />
                  
                  <span className="mt-2 block text-sm font-bold text-ink-900">{label}</span>
                  <span className="mt-1 block text-xs leading-relaxed text-ink-500">{blurb}</span>
                </label>);

            })}
          </div>
        </fieldset>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Full name" htmlFor="name" required error={fieldErrors.name}>
            <Input
              id="name"
              value={form.name}
              onChange={update('name')}
              invalid={Boolean(fieldErrors.name)}
              placeholder="Arjun Patil"
              autoComplete="name"
              required />
            
          </Field>
          <Field label="Email" htmlFor="reg-email" required error={fieldErrors.email}>
            <Input
              id="reg-email"
              type="email"
              value={form.email}
              onChange={update('email')}
              invalid={Boolean(fieldErrors.email)}
              placeholder="you@college.ac.in"
              autoComplete="email"
              required />
            
          </Field>
          <Field label="Phone" htmlFor="phone" required error={fieldErrors.phone}>
            <Input
              id="phone"
              value={form.phone}
              onChange={update('phone')}
              invalid={Boolean(fieldErrors.phone)}
              placeholder="+91 90000 00000"
              autoComplete="tel"
              required />
            
          </Field>
          <Field
            label="Password"
            htmlFor="reg-password"
            required
            error={fieldErrors.password}
            hint="At least 8 characters.">
            
            <Input
              id="reg-password"
              type="password"
              value={form.password}
              onChange={update('password')}
              invalid={Boolean(fieldErrors.password)}
              autoComplete="new-password"
              required />
            
          </Field>
          {role !== 'ADMIN' &&
          <Field
            label="College"
            htmlFor="college"
            required
            error={fieldErrors.collegeId}
            className="sm:col-span-2">
            
              <Select
              id="college"
              value={form.collegeId}
              onChange={update('collegeId')}
              invalid={Boolean(fieldErrors.collegeId)}>
              
                <option value="">Select your college</option>
                {colleges.map((college) =>
              <option key={college.id} value={college.id}>
                    {college.name} ({college.shortName})
                  </option>
              )}
              </Select>
            </Field>
          }
        </div>

        <Button type="submit" size="lg" loading={submitting} className="w-full sm:w-auto">
          Create account
        </Button>
      </form>
    </main>);

}