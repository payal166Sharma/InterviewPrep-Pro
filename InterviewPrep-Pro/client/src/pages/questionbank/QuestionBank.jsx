import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronDown, Heart, Plus, Search, Trash2 } from 'lucide-react';
import api, { errMsg } from '../../services/api';
import useFetch from '../../hooks/useFetch';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/common/PageHeader';
import Modal from '../../components/common/Modal';
import Field from '../../components/common/Field';
import ConfirmButton from '../../components/common/ConfirmButton';
import { Badge, EmptyState, ErrorState, Spinner } from '../../components/common/States';
import { CATEGORIES, DIFF_STYLE } from '../../utils/format';

function AddQuestion({ onClose, onSaved }) {
  const toast = useToast();
  const [f, setF] = useState({ type: 'technical', category: 'JavaScript', difficulty: 'Medium', question: '', answer: '', explanation: '' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await api.post('/questions', f); toast.success('Question added.'); onSaved(); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Type"><select className="input" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value, category: e.target.value === 'hr' ? 'HR' : 'JavaScript' })}><option value="technical">Technical</option><option value="hr">HR</option></select></Field>
        <Field label="Category"><select className="input" value={f.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
        <Field label="Difficulty"><select className="input" value={f.difficulty} onChange={set('difficulty')}>{['Easy', 'Medium', 'Hard'].map((c) => <option key={c}>{c}</option>)}</select></Field>
      </div>
      <Field label="Question"><textarea className="input" rows={2} required value={f.question} onChange={set('question')} /></Field>
      <Field label="Answer"><textarea className="input" rows={3} value={f.answer} onChange={set('answer')} /></Field>
      <Field label="Explanation"><textarea className="input" rows={2} value={f.explanation} onChange={set('explanation')} /></Field>
      <div className="flex justify-end gap-2"><button type="button" className="btn-outline" onClick={onClose}>Cancel</button><button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Add question'}</button></div>
    </form>
  );
}

export default function QuestionBank() {
  const toast = useToast();
  const [sp, setSp] = useSearchParams();
  const [f, setF] = useState({ type: '', category: '', difficulty: '', favorites: false });
  const [search, setSearch] = useState(sp.get('search') || '');
  const [applied, setApplied] = useState(sp.get('search') || '');
  const [open, setOpen] = useState(null);
  const [adding, setAdding] = useState(false);

  const params = { type: f.type || undefined, category: f.category || undefined, difficulty: f.difficulty || undefined, search: applied || undefined, favorites: f.favorites ? 'true' : undefined };
  const { data, loading, error, reload, setData } = useFetch('/questions', params);

  const submitSearch = (e) => { e.preventDefault(); setApplied(search.trim()); setSp(search.trim() ? { search: search.trim() } : {}); };
  const fav = async (q) => {
    try {
      const { data: r } = await api.post(`/questions/${q.id}/favorite`);
      setData((d) => ({ questions: d.questions.map((x) => (x.id === q.id ? { ...x, isFavorite: r.isFavorite } : x)).filter((x) => !(f.favorites && !x.isFavorite)) }));
    } catch (e) { toast.error(errMsg(e)); }
  };
  const del = async (q) => { try { await api.delete(`/questions/${q.id}`); toast.success('Question deleted.'); reload(); } catch (e) { toast.error(errMsg(e)); } };
  const sel = (k, opts, label) => (
    <select aria-label={label} className="input !w-auto" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })}><option value="">{label}</option>{opts.map((o) => (Array.isArray(o) ? <option key={o[0]} value={o[0]}>{o[1]}</option> : <option key={o}>{o}</option>))}</select>
  );

  return (
    <>
      <PageHeader title="Question Bank" subtitle="Technical and HR questions with answers and explanations." actions={<button className="btn-primary" onClick={() => setAdding(true)}><Plus size={16} /> Add question</button>} />
      <div className="card mb-4 flex flex-wrap items-center gap-2">
        <form onSubmit={submitSearch} className="relative min-w-[14rem] flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input className="input pl-9" placeholder="Search questions or answers…" value={search} onChange={(e) => setSearch(e.target.value)} /></form>
        {sel('type', [['technical', 'Technical'], ['hr', 'HR']], 'All types')}
        {sel('category', CATEGORIES, 'All topics')}
        {sel('difficulty', ['Easy', 'Medium', 'Hard'], 'All levels')}
        <button className={`btn-sm ${f.favorites ? 'btn bg-rose-50 text-rose-600' : 'btn-outline'}`} onClick={() => setF({ ...f, favorites: !f.favorites })} aria-pressed={f.favorites}><Heart size={14} fill={f.favorites ? 'currentColor' : 'none'} /> Favorites</button>
      </div>

      {loading ? <Spinner /> : error ? <ErrorState message={error} onRetry={reload} /> : data.questions.length === 0 ? (
        <EmptyState title="No questions found" text="Try clearing a filter or searching for another word." />
      ) : (
        <>
          <p className="mb-3 text-sm text-slate-500">{data.questions.length} question{data.questions.length !== 1 && 's'}</p>
          <ul className="space-y-3">
            {data.questions.map((q) => (
              <li key={q.id} className="card !p-0">
                <div className="flex items-start gap-3 p-4">
                  <button className="flex-1 text-left" onClick={() => setOpen(open === q.id ? null : q.id)} aria-expanded={open === q.id}>
                    <div className="mb-2 flex flex-wrap gap-2"><Badge className="bg-brand-100 text-brand-700">{q.category}</Badge><Badge className="bg-slate-100 text-slate-600">{q.type === 'hr' ? 'HR' : 'Technical'}</Badge><Badge className={DIFF_STYLE[q.difficulty]}>{q.difficulty}</Badge>{q.isCustom && <Badge className="bg-blue-50 text-blue-700">Yours</Badge>}</div>
                    <p className="font-semibold text-slate-900">{q.question}</p>
                  </button>
                  <button onClick={() => fav(q)} aria-label={q.isFavorite ? 'Remove from favorites' : 'Add to favorites'} className={`rounded-lg p-2 ${q.isFavorite ? 'text-rose-500' : 'text-slate-300 hover:text-rose-400'}`}><Heart size={18} fill={q.isFavorite ? 'currentColor' : 'none'} /></button>
                  <button onClick={() => setOpen(open === q.id ? null : q.id)} aria-label="Toggle answer" className="rounded-lg p-2 text-slate-400"><ChevronDown size={18} className={open === q.id ? 'rotate-180' : ''} /></button>
                </div>
                {open === q.id && (
                  <div className="space-y-3 border-t border-slate-100 bg-slate-50/60 p-4 text-sm">
                    <div><p className="mb-1 font-semibold text-slate-700">Answer</p><p className="whitespace-pre-line text-slate-600">{q.answer || 'No answer added.'}</p></div>
                    {q.explanation && <div><p className="mb-1 font-semibold text-slate-700">Explanation</p><p className="text-slate-600">{q.explanation}</p></div>}
                    {q.isCustom && <ConfirmButton onConfirm={() => del(q)} title="Delete this question?"><Trash2 size={14} /> Delete</ConfirmButton>}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      {adding && <Modal title="Add your own question" onClose={() => setAdding(false)} wide><AddQuestion onClose={() => setAdding(false)} onSaved={() => { setAdding(false); reload(); }} /></Modal>}
    </>
  );
}
