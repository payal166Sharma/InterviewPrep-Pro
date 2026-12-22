import { useState } from 'react';
import { Lightbulb, Sparkles } from 'lucide-react';
import api, { errMsg } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/common/PageHeader';
import Field from '../../components/common/Field';
import { AIBadge, Spinner } from '../../components/common/States';
import { LEVELS } from '../../utils/format';

const ROLES = ['Full-Stack Developer', 'Frontend Developer (React)', 'Backend Developer (Node.js)', 'Database / SQL Developer', 'Software Engineer (Java / OOP)', 'Data Analyst'];

function QA({ items, title }) {
  return (
    <div className="card">
      <h2 className="mb-4 font-bold text-slate-900">{title}</h2>
      <ol className="space-y-4">
        {items.map((q, i) => (
          <li key={i} className="rounded-xl bg-slate-50 p-4">
            <p className="font-semibold text-slate-900">{i + 1}. {q.question}</p>
            <p className="mt-2 whitespace-pre-line text-sm text-slate-700"><b>Answer: </b>{q.answer}</p>
            {q.explanation && <p className="mt-2 rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-700"><b>In simple words: </b>{q.explanation}</p>}
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function AIPrep() {
  const toast = useToast();
  const [role, setRole] = useState(ROLES[0]);
  const [level, setLevel] = useState('Fresher');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  const generate = async (e) => {
    e.preventDefault(); setBusy(true);
    try { setResult((await api.post('/ai/prep', { role, level })).data); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="AI Interview Prep" subtitle="Pick a role and level to get questions, answers and tips." />
      <form onSubmit={generate} className="card mb-6 grid gap-4 sm:grid-cols-[1fr_14rem_auto] sm:items-end">
        <Field label="Job role"><input className="input" list="roles" required value={role} onChange={(e) => setRole(e.target.value)} /><datalist id="roles">{ROLES.map((r) => <option key={r} value={r} />)}</datalist></Field>
        <Field label="Experience level"><select className="input" value={level} onChange={(e) => setLevel(e.target.value)}>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select></Field>
        <button className="btn-primary" disabled={busy}><Sparkles size={16} /> {busy ? 'Generating…' : 'Generate'}</button>
      </form>
      {busy && <Spinner label="Preparing your questions…" />}
      {result && !busy && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-3"><AIBadge isMock={result.isMock} />{result.note && <span className="text-xs text-slate-500">{result.note}</span>}</div>
          <QA title="Technical questions" items={result.technical || []} />
          <QA title="HR questions" items={result.hr || []} />
          <div className="card"><h2 className="mb-3 flex items-center gap-2 font-bold text-slate-900"><Lightbulb size={18} className="text-amber-500" /> Interview recommendations</h2><ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">{(result.recommendations || []).map((r, i) => <li key={i}>{r}</li>)}</ul></div>
        </div>
      )}
    </>
  );
}
