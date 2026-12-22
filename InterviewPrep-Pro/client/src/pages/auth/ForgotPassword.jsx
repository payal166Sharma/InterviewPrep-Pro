import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../../components/layout/AuthLayout';
import Field from '../../components/common/Field';
import api, { errMsg } from '../../services/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setError(''); setBusy(true);
    try { setResult((await api.post('/auth/forgot-password', { email })).data); }
    catch (err) { setError(errMsg(err)); }
    finally { setBusy(false); }
  };

  return (
    <AuthLayout title="Forgot password?" subtitle="Enter your email and we'll create a reset link.">
      {result ? (
        <div className="space-y-4">
          <div className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{result.message}</div>
          {result.devResetLink && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              <p className="font-semibold">Development mode</p>
              <p className="mt-1">{result.devNote}</p>
              <a className="mt-2 block break-all font-semibold text-brand-700 underline" href={result.devResetLink}>Open reset link</a>
            </div>
          )}
          <Link to="/login" className="btn-outline w-full">Back to login</Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          {error && <div role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}
          <Field label="Email"><input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
          <button className="btn-primary w-full" disabled={busy}>{busy ? 'Sending…' : 'Create reset link'}</button>
          <p className="text-center text-sm"><Link to="/login" className="font-semibold text-brand-600 hover:underline">Back to login</Link></p>
        </form>
      )}
    </AuthLayout>
  );
}
