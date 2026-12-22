import { useState } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import api, { errMsg } from '../../services/api';
import useFetch from '../../hooks/useFetch';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/common/PageHeader';
import Modal from '../../components/common/Modal';
import Field from '../../components/common/Field';
import ConfirmButton from '../../components/common/ConfirmButton';
import { Badge, EmptyState, ErrorState, Spinner } from '../../components/common/States';
import { STATUSES, STATUS_STYLE, fmtDate, fmtDateTime, toInputDate, toInputDateTime } from '../../utils/format';

function AppForm({ app, onSaved, onClose }) {
  const toast = useToast();
  const [f, setF] = useState({
    company: app?.company || '', jobRole: app?.jobRole || '', status: app?.status || 'Applied', location: app?.location || '', salary: app?.salary || '',
    applicationDate: toInputDate(app?.applicationDate) || new Date().toISOString().slice(0, 10), interviewDate: toInputDateTime(app?.interviewDate),
    requiredSkills: app?.requiredSkills || '', jobDescription: app?.jobDescription || '', notes: app?.notes || '',
  });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      const body = { ...f, interviewDate: f.interviewDate ? new Date(f.interviewDate).toISOString() : null };
      app ? await api.put(`/applications/${app.id}`, body) : await api.post('/applications', body);
      toast.success(app ? 'Application updated.' : 'Application added.'); onSaved();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Company"><input className="input" required value={f.company} onChange={set('company')} /></Field>
        <Field label="Job role"><input className="input" required value={f.jobRole} onChange={set('jobRole')} /></Field>
        <Field label="Status"><select className="input" value={f.status} onChange={set('status')}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></Field>
        <Field label="Location"><input className="input" value={f.location} onChange={set('location')} /></Field>
        <Field label="Application date"><input type="date" className="input" value={f.applicationDate} onChange={set('applicationDate')} /></Field>
        <Field label="Interview date & time"><input type="datetime-local" className="input" value={f.interviewDate} onChange={set('interviewDate')} /></Field>
        <Field label="Salary details"><input className="input" value={f.salary} onChange={set('salary')} placeholder="e.g. 6 LPA" /></Field>
        <Field label="Required skills" hint="Comma separated"><input className="input" value={f.requiredSkills} onChange={set('requiredSkills')} placeholder="React, Node.js, SQL" /></Field>
      </div>
      <Field label="Job description"><textarea className="input" rows={3} value={f.jobDescription} onChange={set('jobDescription')} /></Field>
      <Field label="Personal notes"><textarea className="input" rows={2} value={f.notes} onChange={set('notes')} /></Field>
      <div className="flex justify-end gap-2"><button type="button" className="btn-outline" onClick={onClose}>Cancel</button><button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save application'}</button></div>
    </form>
  );
}

export default function Applications() {
  const toast = useToast();
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [applied, setApplied] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState('DESC');
  const [modal, setModal] = useState(null);
  const { data, loading, error, reload } = useFetch('/applications', { status: status || undefined, search: applied || undefined, sortBy, order });

  const sort = (col) => { if (sortBy === col) setOrder(order === 'ASC' ? 'DESC' : 'ASC'); else { setSortBy(col); setOrder('ASC'); } };
  const Th = ({ col, children }) => <th className="th"><button className="inline-flex items-center gap-1 font-semibold" onClick={() => sort(col)}>{children}{sortBy === col && (order === 'ASC' ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}</button></th>;
  const del = async (a) => { try { await api.delete(`/applications/${a.id}`); toast.success('Application deleted.'); reload(); } catch (e) { toast.error(errMsg(e)); } };
  const quickStatus = async (a, s) => { try { await api.put(`/applications/${a.id}`, { company: a.company, jobRole: a.jobRole, status: s }); reload(); } catch (e) { toast.error(errMsg(e)); } };

  return (
    <>
      <PageHeader title="Job Applications" subtitle="Track every application, interview date and outcome." actions={<button className="btn-primary" onClick={() => setModal({})}><Plus size={16} /> Add application</button>} />
      <div className="card mb-4 flex flex-wrap items-center gap-2">
        <form onSubmit={(e) => { e.preventDefault(); setApplied(search.trim()); }} className="relative min-w-[14rem] flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input className="input pl-9" placeholder="Search company, role, skills…" value={search} onChange={(e) => setSearch(e.target.value)} /></form>
        <select className="input !w-auto" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status"><option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
      </div>

      {loading ? <Spinner /> : error ? <ErrorState message={error} onRetry={reload} /> : data.applications.length === 0 ? (
        <EmptyState title="No applications found" text={applied || status ? 'Try clearing the filters.' : 'Add your first application to start tracking.'} action={!applied && !status && <button className="btn-primary mt-2" onClick={() => setModal({})}>Add application</button>} />
      ) : (
        <div className="card overflow-x-auto !p-0">
          <table className="w-full min-w-[56rem]">
            <thead className="border-b border-slate-100 bg-slate-50/70"><tr><Th col="company">Company</Th><Th col="jobRole">Role</Th><Th col="status">Status</Th><Th col="applicationDate">Applied</Th><Th col="interviewDate">Interview</Th><th className="th">Salary</th><th className="th" /></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {data.applications.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/60">
                  <td className="td"><p className="font-semibold text-slate-900">{a.company}</p>{a.location && <p className="text-xs text-slate-500">{a.location}</p>}</td>
                  <td className="td"><p>{a.jobRole}</p>{a.requiredSkills && <p className="max-w-[14rem] truncate text-xs text-slate-500">{a.requiredSkills}</p>}</td>
                  <td className="td"><select aria-label={`Status for ${a.company}`} value={a.status} onChange={(e) => quickStatus(a, e.target.value)} className={`cursor-pointer rounded-full border-0 py-1 pl-3 pr-7 text-xs font-semibold ${STATUS_STYLE[a.status]}`}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></td>
                  <td className="td text-slate-600">{fmtDate(a.applicationDate)}</td>
                  <td className="td text-slate-600">{a.interviewDate ? fmtDateTime(a.interviewDate) : '—'}</td>
                  <td className="td text-slate-600">{a.salary || '—'}</td>
                  <td className="td"><div className="flex justify-end gap-2"><button className="btn-outline btn-sm" onClick={() => setModal({ app: a })} aria-label="Edit application"><Pencil size={14} /></button><ConfirmButton onConfirm={() => del(a)} title="Delete this application?" label="Delete application"><Trash2 size={14} /></ConfirmButton></div></td>
                </tr>))}
            </tbody>
          </table>
        </div>
      )}
      {modal && <Modal title={modal.app ? 'Edit application' : 'Add application'} onClose={() => setModal(null)} wide><AppForm app={modal.app} onClose={() => setModal(null)} onSaved={() => { setModal(null); reload(); }} /></Modal>}
    </>
  );
}
