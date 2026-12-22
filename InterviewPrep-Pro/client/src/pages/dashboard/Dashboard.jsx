import { Link } from 'react-router-dom';
import { Award, Briefcase, CalendarClock, CheckCircle2, ListTodo, TrendingUp } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/dashboard/StatCard';
import { CategoryBars, Ring, ScoreLine, StatusPie } from '../../components/charts/Charts';
import { EmptyState, ErrorState, Spinner } from '../../components/common/States';
import { fmtDateTime, timeAgo } from '../../utils/format';

export default function Dashboard() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch('/dashboard');
  if (loading) return <Spinner />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const { stats, categoryProgress, applicationStatus, upcomingInterviews, mockScores, activities } = data;
  const scores = mockScores.map((m, i) => ({ label: `#${i + 1}`, score: m.score }));

  return (
    <>
      <PageHeader title={`Hello, ${user.name.split(' ')[0]}`} subtitle="Here is where your interview preparation stands today." actions={<Link to="/study-plan" className="btn-primary">Continue studying</Link>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={Briefcase} label="Total applications" value={stats.totalApplications} tone="blue" />
        <StatCard icon={CalendarClock} label="Upcoming interviews" value={stats.upcomingInterviews} tone="brand" />
        <StatCard icon={Award} label="Selected" value={stats.selected} tone="green" />
        <StatCard icon={CheckCircle2} label="Completed topics" value={stats.completedTopics} tone="green" />
        <StatCard icon={ListTodo} label="Pending tasks" value={stats.pendingTasks} hint={stats.overdueTasks ? `${stats.overdueTasks} overdue` : 'Nothing overdue'} tone={stats.overdueTasks ? 'red' : 'amber'} />
        <div className="card flex items-center gap-4"><Ring value={stats.progress} size={84} /><div><p className="text-sm text-slate-500">Overall preparation</p><p className="text-sm font-semibold text-slate-800">{stats.completedTopics} of {stats.completedTopics + stats.pendingTasks} topics done</p></div></div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2"><h2 className="mb-4 font-bold text-slate-900">Progress by category</h2><div className="h-64"><CategoryBars data={categoryProgress} /></div></div>
        <div className="card"><h2 className="mb-4 font-bold text-slate-900">Application status</h2><div className="h-64"><StatusPie data={applicationStatus} /></div></div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card">
          <h2 className="mb-4 font-bold text-slate-900">Upcoming interviews</h2>
          {upcomingInterviews.length === 0 ? <EmptyState title="No interviews scheduled" text="Add an interview date to an application." action={<Link to="/applications" className="btn-outline btn-sm">Open applications</Link>} icon={CalendarClock} /> : (
            <ul className="space-y-3">{upcomingInterviews.map((a) => (
              <li key={a.id} className="rounded-xl bg-brand-50 p-3"><p className="font-semibold text-slate-900">{a.company}</p><p className="text-sm text-slate-600">{a.jobRole}</p><p className="mt-1 text-xs font-medium text-brand-700">{fmtDateTime(a.interviewDate)}</p></li>
            ))}</ul>
          )}
        </div>
        <div className="card">
          <h2 className="mb-4 flex items-center gap-2 font-bold text-slate-900"><TrendingUp size={18} /> Mock interview scores</h2>
          <div className="h-52"><ScoreLine data={scores} xKey="label" /></div>
        </div>
        <div className="card">
          <h2 className="mb-4 font-bold text-slate-900">Recent activity</h2>
          {activities.length === 0 ? <p className="text-sm text-slate-500">Your activity will appear here.</p> : (
            <ul className="space-y-3">{activities.map((a) => (
              <li key={a.id} className="flex gap-3 text-sm"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-500" /><div><p className="text-slate-700">{a.description}</p><p className="text-xs text-slate-400">{timeAgo(a.createdAt)}</p></div></li>
            ))}</ul>
          )}
        </div>
      </div>
    </>
  );
}
