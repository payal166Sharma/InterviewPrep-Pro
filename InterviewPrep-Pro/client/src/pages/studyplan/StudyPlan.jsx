import { useEffect, useState } from 'react';
import { CalendarDays, CheckCircle2, Circle, Clock, Pencil, Plus, Target, Trash2 } from 'lucide-react';
import api, { errMsg } from '../../services/api';
import useFetch from '../../hooks/useFetch';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/common/PageHeader';
import Modal from '../../components/common/Modal';
import Field from '../../components/common/Field';
import ConfirmButton from '../../components/common/ConfirmButton';
import { Badge, EmptyState, ErrorState, Spinner } from '../../components/common/States';
import { CATEGORIES, fmtDate, toInputDate } from '../../utils/format';

function PlanForm({ plan, onSaved, onClose }) {
  const toast = useToast();
  const [f, setF] = useState({ title: plan?.title || '', description: plan?.description || '', startDate: toInputDate(plan?.startDate), deadline: toInputDate(plan?.deadline), dailyGoalMinutes: plan?.dailyGoalMinutes ?? 60, weeklyGoalTopics: plan?.weeklyGoalTopics ?? 5 });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      const body = { ...f, dailyGoalMinutes: Number(f.dailyGoalMinutes), weeklyGoalTopics: Number(f.weeklyGoalTopics) };
      const { data } = plan ? await api.put(`/study/plans/${plan.id}`, body) : await api.post('/study/plans', body);
      toast.success(plan ? 'Plan updated.' : 'Study plan created.'); onSaved(data.plan);
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Plan title"><input className="input" required value={f.title} onChange={set('title')} placeholder="e.g. Full-Stack Placement Plan" /></Field>
      <Field label="Description"><textarea className="input" rows={2} value={f.description} onChange={set('description')} /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Start date"><input type="date" className="input" value={f.startDate} onChange={set('startDate')} /></Field>
        <Field label="Deadline"><input type="date" className="input" value={f.deadline} onChange={set('deadline')} /></Field>
        <Field label="Daily goal (minutes)"><input type="number" min="0" max="1440" className="input" value={f.dailyGoalMinutes} onChange={set('dailyGoalMinutes')} /></Field>
        <Field label="Weekly goal (topics)"><input type="number" min="0" max="100" className="input" value={f.weeklyGoalTopics} onChange={set('weeklyGoalTopics')} /></Field>
      </div>
      <div className="flex justify-end gap-2"><button type="button" className="btn-outline" onClick={onClose}>Cancel</button><button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save plan'}</button></div>
    </form>
  );
}

function TopicForm({ planId, topic, onSaved, onClose }) {
  const toast = useToast();
  const [f, setF] = useState({ title: topic?.title || '', category: topic?.category || 'JavaScript', priority: topic?.priority || 'Medium', deadline: toInputDate(topic?.deadline), notes: topic?.notes || '' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      topic ? await api.put(`/study/topics/${topic.id}`, f) : await api.post(`/study/plans/${planId}/topics`, f);
      toast.success(topic ? 'Topic updated.' : 'Topic added.'); onSaved();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Topic"><input className="input" required value={f.title} onChange={set('title')} placeholder="e.g. React Hooks" /></Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Category"><select className="input" value={f.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
        <Field label="Priority"><select className="input" value={f.priority} onChange={set('priority')}>{['Low', 'Medium', 'High'].map((c) => <option key={c}>{c}</option>)}</select></Field>
        <Field label="Deadline"><input type="date" className="input" value={f.deadline} onChange={set('deadline')} /></Field>
      </div>
      <Field label="Notes"><textarea className="input" rows={3} value={f.notes} onChange={set('notes')} /></Field>
      <div className="flex justify-end gap-2"><button type="button" className="btn-outline" onClick={onClose}>Cancel</button><button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save topic'}</button></div>
    </form>
  );
}

export default function StudyPlan() {
  const toast = useToast();
  const { data, loading, error, reload } = useFetch('/study/plans');
  const [selectedId, setSelectedId] = useState(null);
  const [modal, setModal] = useState(null); // {type:'plan'|'topic', item}
  const [filter, setFilter] = useState('all');
  const [cat, setCat] = useState('');

  const plans = data?.plans || [];
  useEffect(() => { if (plans.length && !plans.some((p) => p.id === selectedId)) setSelectedId(plans[0].id); }, [plans, selectedId]);
  const plan = plans.find((p) => p.id === selectedId);

  if (loading) return <Spinner />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const toggle = async (t) => { try { await api.patch(`/study/topics/${t.id}/toggle`); reload(); } catch (e) { toast.error(errMsg(e)); } };
  const delTopic = async (t) => { try { await api.delete(`/study/topics/${t.id}`); toast.success('Topic deleted.'); reload(); } catch (e) { toast.error(errMsg(e)); } };
  const delPlan = async () => { try { await api.delete(`/study/plans/${plan.id}`); toast.success('Plan deleted.'); setSelectedId(null); reload(); } catch (e) { toast.error(errMsg(e)); } };
  const today = new Date().toISOString().slice(0, 10);

  const topics = (plan?.topics || []).filter((t) => (filter === 'all' ? true : filter === 'done' ? t.completed : !t.completed) && (!cat || t.category === cat));
  const weekAgo = Date.now() - 7 * 86400000;
  const doneThisWeek = (plan?.topics || []).filter((t) => t.completed && t.completedAt && new Date(t.completedAt).getTime() >= weekAgo).length;

  return (
    <>
      <PageHeader title="Study Plan" subtitle="Plan topics, set goals and track what you have completed."
        actions={<button className="btn-primary" onClick={() => setModal({ type: 'plan' })}><Plus size={16} /> New plan</button>} />

      {plans.length === 0 ? (
        <EmptyState title="No study plans yet" text="Create a plan, then add topics like React Hooks or SQL Joins." action={<button className="btn-primary mt-2" onClick={() => setModal({ type: 'plan' })}>Create your first plan</button>} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
          <div className="space-y-3">
            {plans.map((p) => (
              <button key={p.id} onClick={() => setSelectedId(p.id)} className={`card w-full text-left transition ${p.id === selectedId ? 'ring-2 ring-brand-500' : 'hover:border-brand-500/40'}`}>
                <p className="font-bold text-slate-900">{p.title}</p>
                <p className="mt-1 text-xs text-slate-500">{p.completedTopics}/{p.totalTopics} topics{p.deadline ? ` · due ${fmtDate(p.deadline)}` : ''}</p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-brand-100"><div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-blue-500" style={{ width: `${p.progress}%` }} /></div>
                <p className="mt-1 text-right text-xs font-semibold text-brand-700">{p.progress}%</p>
              </button>
            ))}
          </div>

          {plan && (
            <div className="space-y-4">
              <div className="card">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div><h2 className="text-xl font-bold text-slate-900">{plan.title}</h2>{plan.description && <p className="mt-1 text-sm text-slate-500">{plan.description}</p>}</div>
                  <div className="flex gap-2">
                    <button className="btn-outline btn-sm" onClick={() => setModal({ type: 'plan', item: plan })}><Pencil size={14} /> Edit</button>
                    <ConfirmButton onConfirm={delPlan} title="Delete this plan?" message="The plan and all its topics will be deleted."><Trash2 size={14} /> Delete</ConfirmButton>
                  </div>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-slate-50 p-3"><p className="flex items-center gap-1.5 text-xs text-slate-500"><Clock size={14} /> Daily goal</p><p className="font-bold">{plan.dailyGoalMinutes} min</p></div>
                  <div className="rounded-xl bg-slate-50 p-3"><p className="flex items-center gap-1.5 text-xs text-slate-500"><Target size={14} /> Weekly goal</p><p className="font-bold">{doneThisWeek} / {plan.weeklyGoalTopics} topics this week</p></div>
                  <div className="rounded-xl bg-slate-50 p-3"><p className="flex items-center gap-1.5 text-xs text-slate-500"><CalendarDays size={14} /> Deadline</p><p className="font-bold">{fmtDate(plan.deadline)}</p></div>
                </div>
              </div>

              <div className="card">
                <div className="mb-4 flex flex-wrap items-center gap-2">
                  <div className="flex rounded-xl bg-slate-100 p-1 text-sm font-semibold">
                    {[['all', 'All'], ['pending', 'Pending'], ['done', 'Completed']].map(([k, l]) => <button key={k} onClick={() => setFilter(k)} className={`rounded-lg px-3 py-1.5 ${filter === k ? 'bg-white shadow-sm' : 'text-slate-500'}`}>{l}</button>)}
                  </div>
                  <select className="input !w-auto" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Filter by category"><option value="">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
                  <button className="btn-primary btn-sm ml-auto" onClick={() => setModal({ type: 'topic' })}><Plus size={14} /> Add topic</button>
                </div>
                {topics.length === 0 ? <EmptyState title="No topics here" text={plan.topics.length ? 'Try a different filter.' : 'Add your first topic to this plan.'} /> : (
                  <ul className="divide-y divide-slate-100">
                    {topics.map((t) => {
                      const overdue = !t.completed && t.deadline && t.deadline < today;
                      return (
                        <li key={t.id} className="flex items-center gap-3 py-3">
                          <button onClick={() => toggle(t)} aria-label={t.completed ? 'Mark as pending' : 'Mark as completed'} className={t.completed ? 'text-emerald-500' : 'text-slate-300 hover:text-brand-500'}>{t.completed ? <CheckCircle2 /> : <Circle />}</button>
                          <div className="min-w-0 flex-1">
                            <p className={`font-semibold ${t.completed ? 'text-slate-400 line-through' : 'text-slate-800'}`}>{t.title}</p>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs"><Badge className="bg-brand-100 text-brand-700">{t.category}</Badge><Badge className={t.priority === 'High' ? 'bg-red-50 text-red-600' : 'bg-slate-100 text-slate-600'}>{t.priority}</Badge>{t.deadline && <span className={overdue ? 'font-semibold text-red-600' : 'text-slate-500'}>{overdue ? 'Overdue · ' : 'Due '}{fmtDate(t.deadline)}</span>}</div>
                          </div>
                          <button className="btn-outline btn-sm" onClick={() => setModal({ type: 'topic', item: t })} aria-label="Edit topic"><Pencil size={14} /></button>
                          <ConfirmButton onConfirm={() => delTopic(t)} title="Delete this topic?" label="Delete topic"><Trash2 size={14} /></ConfirmButton>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {modal?.type === 'plan' && <Modal title={modal.item ? 'Edit study plan' : 'New study plan'} onClose={() => setModal(null)}><PlanForm plan={modal.item} onClose={() => setModal(null)} onSaved={(p) => { setModal(null); if (!modal.item) setSelectedId(p.id); reload(); }} /></Modal>}
      {modal?.type === 'topic' && <Modal title={modal.item ? 'Edit topic' : 'Add topic'} onClose={() => setModal(null)}><TopicForm planId={plan.id} topic={modal.item} onClose={() => setModal(null)} onSaved={() => { setModal(null); reload(); }} /></Modal>}
    </>
  );
}
