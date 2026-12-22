import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/layout/AuthLayout';
import Field from '../../components/common/Field';
import { useAuth } from '../../context/AuthContext';
import { errMsg } from '../../services/api';

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/dashboard" replace />;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setError('');
    if (form.password !== form.confirm) return setError('Passwords do not match.');
    setBusy(true);
    try { await register(form.name, form.email, form.password); navigate('/dashboard', { replace: true }); }
    catch (err) { setError(errMsg(err)); }
    finally { setBusy(false); }
  };

  return (
    <AuthLayout title="Create your account" subtitle="Start preparing smarter in under a minute.">
      <form onSubmit={submit} className="space-y-4">
        {error && <div role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}
        <Field label="Full name"><input className="input" required minLength={2} value={form.name} onChange={set('name')} autoComplete="name" /></Field>
        <Field label="Email"><input className="input" type="email" required value={form.email} onChange={set('email')} autoComplete="email" /></Field>
        <Field label="Password" hint="At least 8 characters with a letter and a number."><input className="input" type="password" required minLength={8} value={form.password} onChange={set('password')} autoComplete="new-password" /></Field>
        <Field label="Confirm password"><input className="input" type="password" required value={form.confirm} onChange={set('confirm')} autoComplete="new-password" /></Field>
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Creating account…' : 'Sign up'}</button>
        <p className="text-center text-sm text-slate-500">Already registered? <Link to="/login" className="font-semibold text-brand-600 hover:underline">Log in</Link></p>
      </form>
    </AuthLayout>
  );
}
