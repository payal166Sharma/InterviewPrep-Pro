import { useRef, useState } from 'react';
import { Camera, LogOut } from 'lucide-react';
import api, { errMsg } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/common/PageHeader';
import Field from '../../components/common/Field';
import { LEVELS } from '../../utils/format';

const Toggle = ({ label, hint, checked, onChange }) => (
  <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl bg-slate-50 p-3">
    <span><span className="block text-sm font-semibold text-slate-800">{label}</span><span className="text-xs text-slate-500">{hint}</span></span>
    <input type="checkbox" role="switch" className="h-5 w-5 accent-brand-600" checked={checked} onChange={(e) => onChange(e.target.checked)} />
  </label>
);

export default function Profile() {
  const { user, refresh, logout } = useAuth();
  const toast = useToast();
  const fileRef = useRef(null);
  const p = user.profile || {};
  const [f, setF] = useState({ name: user.name, headline: p.headline || '', phone: p.phone || '', location: p.location || '', targetRole: p.targetRole || '', experienceLevel: p.experienceLevel || 'Fresher', bio: p.bio || '' });
  const [prefs, setPrefs] = useState({ notifyInterview: p.notifyInterview ?? true, notifyStudy: p.notifyStudy ?? true, notifyFollowup: p.notifyFollowup ?? true, dailyGoalMinutes: p.dailyGoalMinutes ?? 60 });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [busy, setBusy] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const run = async (key, fn, ok) => { setBusy(key); try { await fn(); toast.success(ok); } catch (e) { toast.error(errMsg(e)); } finally { setBusy(''); } };

  const saveProfile = (e) => { e.preventDefault(); run('profile', async () => { await api.put('/profile', f); await refresh(); }, 'Profile saved.'); };
  const savePrefs = () => run('prefs', async () => { await api.put('/profile/preferences', { ...prefs, dailyGoalMinutes: Number(prefs.dailyGoalMinutes) }); await refresh(); }, 'Settings saved.');
  const changePw = (e) => {
    e.preventDefault();
    if (pw.newPassword !== pw.confirm) return toast.error('New passwords do not match.');
    run('pw', async () => { await api.put('/auth/change-password', { currentPassword: pw.currentPassword, newPassword: pw.newPassword }); setPw({ currentPassword: '', newPassword: '', confirm: '' }); }, 'Password changed.');
  };
  const upload = (e) => {
    const file = e.target.files[0]; if (!file) return;
    if (file.size > 2 * 1024 * 1024) return toast.error('Image must be 2 MB or smaller.');
    const fd = new FormData(); fd.append('avatar', file);
    run('avatar', async () => { await api.post('/profile/avatar', fd); await refresh(); }, 'Profile picture updated.');
  };

  return (
    <>
      <PageHeader title="Profile & Settings" subtitle="Manage your details, security and notification preferences." actions={<button className="btn-outline" onClick={logout}><LogOut size={16} /> Log out</button>} />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card flex flex-col items-center text-center">
          <div className="relative">
            {p.avatar ? <img src={p.avatar} alt="Your profile" className="h-28 w-28 rounded-full object-cover" /> : <div className="grid h-28 w-28 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-blue-500 text-4xl font-bold text-white">{user.name[0].toUpperCase()}</div>}
            <button onClick={() => fileRef.current.click()} aria-label="Change profile picture" className="absolute bottom-0 right-0 grid h-9 w-9 place-items-center rounded-full bg-navy-900 text-white shadow hover:bg-navy-700"><Camera size={16} /></button>
            <input ref={fileRef} type="file" accept=".png,.jpg,.jpeg,.webp" className="hidden" onChange={upload} />
          </div>
          <h2 className="mt-4 text-lg font-bold">{user.name}</h2><p className="text-sm text-slate-500">{user.email}</p>
          {p.headline && <p className="mt-2 text-sm text-slate-600">{p.headline}</p>}
          {busy === 'avatar' && <p className="mt-2 text-xs text-slate-500">Uploading…</p>}
        </div>

        <form onSubmit={saveProfile} className="card space-y-4 lg:col-span-2">
          <h2 className="font-bold">Personal details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name"><input className="input" required minLength={2} value={f.name} onChange={set('name')} /></Field>
            <Field label="Email"><input className="input bg-slate-50" value={user.email} disabled /></Field>
            <Field label="Headline"><input className="input" value={f.headline} onChange={set('headline')} placeholder="e.g. Aspiring Full-Stack Developer" /></Field>
            <Field label="Phone"><input className="input" value={f.phone} onChange={set('phone')} /></Field>
            <Field label="Location"><input className="input" value={f.location} onChange={set('location')} /></Field>
            <Field label="Target role"><input className="input" value={f.targetRole} onChange={set('targetRole')} /></Field>
            <Field label="Experience level"><select className="input" value={f.experienceLevel} onChange={set('experienceLevel')}>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select></Field>
          </div>
          <Field label="About you"><textarea className="input" rows={3} value={f.bio} onChange={set('bio')} /></Field>
          <div className="text-right"><button className="btn-primary" disabled={busy === 'profile'}>{busy === 'profile' ? 'Saving…' : 'Save profile'}</button></div>
        </form>

        <div className="card space-y-3 lg:col-span-2">
          <h2 className="font-bold">Account settings</h2>
          <Toggle label="Interview reminders" hint="Notify me about interviews in the next 3 days" checked={prefs.notifyInterview} onChange={(v) => setPrefs({ ...prefs, notifyInterview: v })} />
          <Toggle label="Study reminders" hint="Notify me about topics that are due or overdue" checked={prefs.notifyStudy} onChange={(v) => setPrefs({ ...prefs, notifyStudy: v })} />
          <Toggle label="Application follow-ups" hint="Remind me when an application has had no update for 7 days" checked={prefs.notifyFollowup} onChange={(v) => setPrefs({ ...prefs, notifyFollowup: v })} />
          <div className="max-w-xs"><Field label="Daily study goal (minutes)"><input type="number" min="0" max="1440" className="input" value={prefs.dailyGoalMinutes} onChange={(e) => setPrefs({ ...prefs, dailyGoalMinutes: e.target.value })} /></Field></div>
          <div className="text-right"><button className="btn-primary" onClick={savePrefs} disabled={busy === 'prefs'}>{busy === 'prefs' ? 'Saving…' : 'Save settings'}</button></div>
        </div>

        <form onSubmit={changePw} className="card space-y-4">
          <h2 className="font-bold">Change password</h2>
          <Field label="Current password"><input className="input" type="password" required autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></Field>
          <Field label="New password" hint="8+ characters, with a letter and a number"><input className="input" type="password" required minLength={8} autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></Field>
          <Field label="Confirm new password"><input className="input" type="password" required autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} /></Field>
          <button className="btn-primary w-full" disabled={busy === 'pw'}>{busy === 'pw' ? 'Updating…' : 'Update password'}</button>
        </form>
      </div>
    </>
  );
}
