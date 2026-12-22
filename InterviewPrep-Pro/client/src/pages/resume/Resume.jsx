import { useRef, useState } from 'react';
import { FileText, Trash2, UploadCloud } from 'lucide-react';
import api, { errMsg } from '../../services/api';
import useFetch from '../../hooks/useFetch';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/common/PageHeader';
import Field from '../../components/common/Field';
import ConfirmButton from '../../components/common/ConfirmButton';
import { AIBadge, Badge, EmptyState, Spinner } from '../../components/common/States';
import { Ring } from '../../components/charts/Charts';
import { fmtDate } from '../../utils/format';

const MAX = 5 * 1024 * 1024;
const List = ({ title, items, tone }) => (
  <div className="card"><h3 className="mb-3 font-bold text-slate-900">{title}</h3>
    {items?.length ? <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700">{items.map((s, i) => <li key={i}>{s}</li>)}</ul> : <p className="text-sm text-slate-400">Nothing to show.</p>}
  </div>
);
const Chips = ({ title, items, className }) => (
  <div className="card"><h3 className="mb-3 font-bold text-slate-900">{title}</h3>
    {items?.length ? <div className="flex flex-wrap gap-2">{items.map((s) => <Badge key={s} className={className}>{s}</Badge>)}</div> : <p className="text-sm text-slate-400">None found.</p>}
  </div>
);

export default function Resume() {
  const toast = useToast();
  const fileRef = useRef(null);
  const { data: list, reload } = useFetch('/resumes');
  const [file, setFile] = useState(null);
  const [jd, setJd] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null); // {resume, analysis, note}

  const pick = (f) => {
    if (!f) return;
    const ext = f.name.split('.').pop().toLowerCase();
    if (!['pdf', 'docx'].includes(ext)) return toast.error('Only PDF and DOCX files are allowed.');
    if (f.size > MAX) return toast.error('File is too large. Maximum size is 5 MB.');
    setFile(f);
  };

  const analyze = async (e) => {
    e.preventDefault();
    if (!file) return toast.error('Choose a resume file first.');
    const fd = new FormData(); fd.append('resume', file); if (jd.trim()) fd.append('jobDescription', jd);
    setBusy(true);
    try { const { data } = await api.post('/resumes', fd); setResult(data); setFile(null); if (fileRef.current) fileRef.current.value = ''; reload(); }
    catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  const open = async (r) => {
    try { const { data } = await api.get(`/resumes/${r.id}`); setResult({ resume: data.resume, analysis: data.analyses[0] }); setJd(data.analyses[0]?.jobDescription || ''); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    catch (err) { toast.error(errMsg(err)); }
  };
  const rematch = async () => {
    if (jd.trim().length < 20) return toast.error('Paste a job description (at least 20 characters).');
    setBusy(true);
    try { const { data } = await api.post(`/resumes/${result.resume.id}/match`, { jobDescription: jd }); setResult({ ...result, analysis: data.analysis, note: data.note }); }
    catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  const del = async (r) => { try { await api.delete(`/resumes/${r.id}`); if (result?.resume?.id === r.id) setResult(null); toast.success('Resume deleted.'); reload(); } catch (err) { toast.error(errMsg(err)); } };

  const a = result?.analysis;
  return (
    <>
      <PageHeader title="Resume Analyzer" subtitle="Upload a PDF or DOCX to see your skills, strengths and gaps." />
      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={analyze} className="card space-y-4 lg:col-span-2">
          <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files[0]); }} onClick={() => fileRef.current?.click()}
            className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-brand-500/40 bg-brand-50/50 px-4 py-8 text-center hover:bg-brand-50">
            <UploadCloud className="text-brand-600" size={30} />
            <p className="font-semibold text-slate-800">{file ? file.name : 'Drop your resume here or click to browse'}</p>
            <p className="text-xs text-slate-500">PDF or DOCX · up to 5 MB</p>
            <input ref={fileRef} type="file" accept=".pdf,.docx" className="hidden" onChange={(e) => pick(e.target.files[0])} />
          </div>
          <Field label="Job description (optional)" hint="Paste a job post to see your match score and missing skills."><textarea className="input" rows={5} value={jd} onChange={(e) => setJd(e.target.value)} placeholder="Paste the job description here…" /></Field>
          <div className="flex flex-wrap gap-2">
            <button className="btn-primary" disabled={busy}>{busy ? 'Analyzing…' : 'Upload & analyze'}</button>
            {result && <button type="button" className="btn-outline" disabled={busy} onClick={rematch}>Match current resume to this job</button>}
          </div>
        </form>
        <div className="card">
          <h2 className="mb-3 font-bold text-slate-900">Your resumes</h2>
          {!list ? <Spinner /> : list.resumes.length === 0 ? <p className="text-sm text-slate-500">No resumes uploaded yet.</p> : (
            <ul className="space-y-2">{list.resumes.map((r) => (
              <li key={r.id} className="flex items-center gap-2 rounded-xl bg-slate-50 p-2.5">
                <button className="flex min-w-0 flex-1 items-center gap-2 text-left" onClick={() => open(r)}><FileText size={18} className="shrink-0 text-brand-600" /><span className="min-w-0"><span className="block truncate text-sm font-semibold">{r.originalName}</span><span className="text-xs text-slate-500">{fmtDate(r.createdAt)}</span></span></button>
                <ConfirmButton onConfirm={() => del(r)} title="Delete this resume?" label="Delete resume"><Trash2 size={14} /></ConfirmButton>
              </li>))}</ul>
          )}
        </div>
      </div>

      {busy && <Spinner label="Reading your resume…" />}
      {a && !busy && (
        <div className="mt-6 space-y-6">
          <div className="flex flex-wrap items-center gap-3"><h2 className="text-lg font-bold">Results for {result.resume.originalName}</h2><AIBadge isMock={a.isMock} />{result.note && <span className="text-xs text-slate-500">{result.note}</span>}</div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="card flex items-center gap-5"><Ring value={Math.round(a.overallScore || 0)} label="Resume score" /><p className="text-sm text-slate-600">An overall estimate based on skills, structure and measurable results.</p></div>
            <div className="card flex items-center gap-5">{a.matchScore != null ? <><Ring value={Math.round(a.matchScore)} label="Job match" /><p className="text-sm text-slate-600">How many of the job's required skills appear in your resume.</p></> : <p className="text-sm text-slate-500">Add a job description to see your match score and missing skills.</p>}</div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Chips title="Technical skills found" items={a.technicalSkills} className="bg-brand-100 text-brand-700" />
            <Chips title="Soft skills found" items={a.softSkills} className="bg-blue-50 text-blue-700" />
            {a.matchScore != null && <Chips title="Missing skills for this job" items={a.missingSkills} className="bg-red-50 text-red-600" />}
            <List title="Strengths" items={a.strengths} />
            <List title="Weaknesses" items={a.weaknesses} />
            <List title="Improvement suggestions" items={a.suggestions} />
          </div>
        </div>
      )}
      {!a && !busy && <div className="mt-6"><EmptyState title="No analysis yet" text="Upload a resume to see detailed feedback." icon={FileText} /></div>}
    </>
  );
}
