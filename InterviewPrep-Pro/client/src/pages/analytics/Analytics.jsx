import { useState } from 'react';
import useFetch from '../../hooks/useFetch';
import PageHeader from '../../components/common/PageHeader';
import { ErrorState, Spinner } from '../../components/common/States';
import { ActivityBars, CategoryBars, ScoreLine, StatusPie } from '../../components/charts/Charts';
import { fmtDate } from '../../utils/format';

const Metric = ({ label, value, hint }) => <div className="card"><p className="text-sm text-slate-500">{label}</p><p className="mt-1 text-3xl font-extrabold text-slate-900">{value}</p>{hint && <p className="text-xs text-slate-400">{hint}</p>}</div>;

export default function Analytics() {
  const [period, setPeriod] = useState('weekly');
  const { data, loading, error, reload } = useFetch('/analytics', { period });
  const s = data?.summary;
  return (
    <>
      <PageHeader title="Analytics" subtitle="See how your preparation and job search are progressing."
        actions={<div className="flex rounded-xl bg-slate-200/70 p-1 text-sm font-semibold">{['weekly', 'monthly'].map((p) => <button key={p} onClick={() => setPeriod(p)} className={`rounded-lg px-4 py-1.5 capitalize ${period === p ? 'bg-white shadow-sm' : 'text-slate-500'}`}>{p}</button>)}</div>} />
      {loading && !data ? <Spinner /> : error ? <ErrorState message={error} onRetry={reload} /> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Metric label="Overall performance" value={`${s.overallPerformance}/100`} hint="Topic completion + mock scores" />
            <Metric label="Topics completed" value={`${s.topicCompletion}%`} />
            <Metric label="Avg mock score" value={s.avgMockScore ?? '—'} hint={`${s.mockInterviews} interview${s.mockInterviews === 1 ? '' : 's'}`} />
            <Metric label="Offer rate" value={`${s.successRate}%`} hint={`${s.totalApplications} applications`} />
          </div>
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="card lg:col-span-2"><h2 className="mb-4 font-bold">{period === 'weekly' ? 'Weekly report (last 8 weeks)' : 'Monthly report (last 6 months)'}</h2><div className="h-72"><ActivityBars data={data.series} /></div></div>
            <div className="card"><h2 className="mb-4 font-bold">Average mock score over time</h2><div className="h-64"><ScoreLine data={data.series.filter((x) => x.avgMockScore != null)} xKey="period" yKey="avgMockScore" /></div></div>
            <div className="card"><h2 className="mb-4 font-bold">Application status</h2><div className="h-64"><StatusPie data={data.applicationStats} /></div></div>
            <div className="card"><h2 className="mb-4 font-bold">Topic completion by category</h2><div className="h-64"><CategoryBars data={data.topicStats} /></div></div>
            <div className="card"><h2 className="mb-4 font-bold">Recent mock interviews</h2>
              {data.mockScores.length === 0 ? <p className="text-sm text-slate-500">No completed mock interviews yet.</p> : (
                <ul className="divide-y divide-slate-100">{[...data.mockScores].reverse().slice(0, 6).map((m) => <li key={m.id} className="flex items-center justify-between py-2.5 text-sm"><span><b>{m.label}</b> <span className="text-slate-500">· {m.type} · {fmtDate(m.date)}</span></span><span className="font-bold text-brand-700">{m.score}/10</span></li>)}</ul>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}
