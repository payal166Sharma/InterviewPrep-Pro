import { useState } from 'react';
import { CheckCircle2, History, Mic, Trash2 } from 'lucide-react';
import api, { errMsg } from '../../services/api';
import useFetch from '../../hooks/useFetch';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/common/PageHeader';
import Field from '../../components/common/Field';
import ConfirmButton from '../../components/common/ConfirmButton';
import { AIBadge, Badge, EmptyState, Spinner } from '../../components/common/States';
import { Ring } from '../../components/charts/Charts';
import { LEVELS, fmtDateTime } from '../../utils/format';

const scoreTone = (s) => (s >= 7.5 ? 'bg-emerald-50 text-emerald-700' : s >= 5 ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-600');

export default function MockInterview() {
  const toast = useToast();
  const { data: hist, loading, reload } = useFetch('/mock');
  const [setup, setSetup] = useState({ jobRole: 'Full-Stack Developer', interviewType: 'Technical', experienceLevel: 'Fresher', count: 5 });
  const [interview, setInterview] = useState(null);
  const [answers, setAnswers] = useState({});
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const start = async (e) => {
    e.preventDefault(); setBusy(true);
    try { const { data } = await api.post('/mock', { ...setup, count: Number(setup.count) }); setInterview(data.interview); setAnswers({}); setNote(data.note || ''); }
    catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  const submit = async () => {
    const answered = Object.values(answers).filter((a) => a?.trim()).length;
    if (!answered) return toast.error('Answer at least one question before submitting.');
    setBusy(true);
    try { const { data } = await api.post(`/mock/${interview.id}/submit`, { answers }); setInterview(data.interview); setNote(data.note || ''); reload(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  const openOld = async (id) => { try { const { data } = await api.get(`/mock/${id}`); setInterview(data.interview); setAnswers({}); setNote(''); window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (err) { toast.error(errMsg(err)); } };
  const del = async (id) => { try { await api.delete(`/mock/${id}`); if (interview?.id === id) setInterview(null); toast.success('Interview deleted.'); reload(); } catch (err) { toast.error(errMsg(err)); } };

  const done = interview?.status === 'completed';
  return (
    <>
      <PageHeader title="Mock Interview" subtitle="Practise with generated questions, then get a score and feedback." />

      {!interview && (
        <form onSubmit={start} className="card mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
          <div className="lg:col-span-2"><Field label="Job role"><input className="input" required value={setup.jobRole} onChange={(e) => setSetup({ ...setup, jobRole: e.target.value })} /></Field></div>
          <Field label="Interview type"><select className="input" value={setup.interviewType} onChange={(e) => setSetup({ ...setup, interviewType: e.target.value })}>{['Technical', 'HR', 'Mixed'].map((t) => <option key={t}>{t}</option>)}</select></Field>
          <Field label="Level"><select className="input" value={setup.experienceLevel} onChange={(e) => setSetup({ ...setup, experienceLevel: e.target.value })}>{LEVELS.map((t) => <option key={t}>{t}</option>)}</select></Field>
          <div className="flex gap-2"><div className="w-20"><Field label="Questions"><input type="number" min="3" max="10" className="input" value={setup.count} onChange={(e) => setSetup({ ...setup, count: e.target.value })} /></Field></div><button className="btn-primary flex-1 self-end" disabled={busy}><Mic size={16} /> {busy ? 'Preparing…' : 'Start'}</button></div>
        </form>
      )}

      {interview && (
        <div className="mb-8 space-y-4">
          <div className="card flex flex-wrap items-center justify-between gap-3">
            <div><h2 className="text-lg font-bold">{interview.jobRole} · {interview.interviewType}</h2><div className="mt-1 flex items-center gap-2"><Badge className="bg-slate-100 text-slate-600">{interview.experienceLevel}</Badge><AIBadge isMock={interview.isMock} />{note && <span className="text-xs text-slate-500">{note}</span>}</div></div>
            <button className="btn-outline btn-sm" onClick={() => setInterview(null)}>{done ? 'Start a new interview' : 'Cancel'}</button>
          </div>

          {done && (
            <div className="card flex flex-wrap items-center gap-6"><Ring value={Math.round((interview.overallScore || 0) * 10)} label={`${interview.overallScore}/10`} size={130} /><div className="min-w-0 flex-1"><h3 className="font-bold text-slate-900">Performance feedback</h3><p className="mt-1 text-sm text-slate-700">{interview.feedback}</p></div></div>
          )}

          {interview.questions.map((q, i) => (
            <div key={q.id} className="card">
              <p className="font-semibold text-slate-900">Q{i + 1}. {q.question}</p>
              {!done ? (
                <textarea className="input mt-3" rows={4} placeholder="Type your answer…" aria-label={`Answer to question ${i + 1}`} value={answers[q.id] || ''} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })} />
              ) : (
                <div className="mt-3 space-y-3 text-sm">
                  <div className="rounded-xl bg-slate-50 p-3"><p className="mb-1 font-semibold text-slate-600">Your answer</p><p className="whitespace-pre-line">{q.answer?.answer || <em className="text-slate-400">No answer</em>}</p></div>
                  <div className="flex items-start gap-3"><Badge className={scoreTone(q.answer?.score || 0)}>{q.answer?.score ?? 0}/10</Badge><p className="text-slate-700">{q.answer?.feedback}</p></div>
                  {q.idealAnswer && <div className="rounded-xl bg-brand-50 p-3"><p className="mb-1 font-semibold text-brand-700">Model answer</p><p className="whitespace-pre-line text-slate-700">{q.idealAnswer}</p></div>}
                </div>
              )}
            </div>
          ))}
          {!done && <div className="flex justify-end"><button className="btn-primary" onClick={submit} disabled={busy}><CheckCircle2 size={16} /> {busy ? 'Evaluating…' : 'Submit answers'}</button></div>}
        </div>
      )}

      <div className="card">
        <h2 className="mb-4 flex items-center gap-2 font-bold text-slate-900"><History size={18} /> Interview history</h2>
        {loading ? <Spinner /> : hist.interviews.length === 0 ? <EmptyState title="No interviews yet" text="Your completed practice rounds and scores will appear here." icon={Mic} /> : (
          <div className="overflow-x-auto"><table className="w-full min-w-[34rem]"><thead className="border-b border-slate-100"><tr><th className="th">Role</th><th className="th">Type</th><th className="th">Date</th><th className="th">Score</th><th className="th" /></tr></thead>
            <tbody className="divide-y divide-slate-100">{hist.interviews.map((m) => (
              <tr key={m.id}><td className="td font-semibold">{m.jobRole}</td><td className="td">{m.interviewType}</td><td className="td text-slate-500">{fmtDateTime(m.completedAt || m.createdAt)}</td>
                <td className="td">{m.status === 'completed' ? <Badge className={scoreTone(m.overallScore)}>{m.overallScore}/10</Badge> : <Badge className="bg-slate-100 text-slate-500">Unfinished</Badge>}</td>
                <td className="td"><div className="flex justify-end gap-2"><button className="btn-outline btn-sm" onClick={() => openOld(m.id)}>{m.status === 'completed' ? 'Review' : 'Resume'}</button><ConfirmButton onConfirm={() => del(m.id)} title="Delete this interview?" label="Delete interview"><Trash2 size={14} /></ConfirmButton></div></td></tr>))}</tbody></table></div>
        )}
      </div>
    </>
  );
}
