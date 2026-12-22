import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { STATUS_COLOR } from '../../utils/format';

const axis = { fontSize: 12, fill: '#64748b' };
const NoData = ({ text = 'No data yet' }) => <div className="grid h-full place-items-center text-sm text-slate-400">{text}</div>;

export function CategoryBars({ data }) {
  if (!data?.length) return <NoData text="Add study topics to see progress by category." />;
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
        <XAxis dataKey="category" tick={axis} tickLine={false} axisLine={false} />
        <YAxis tick={axis} tickLine={false} axisLine={false} domain={[0, 100]} unit="%" />
        <Tooltip formatter={(v) => `${v}%`} cursor={{ fill: '#f1f5f9' }} />
        <Bar dataKey="percent" name="Completed" fill="#7c5cf0" radius={[8, 8, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function StatusPie({ data }) {
  if (!data?.length) return <NoData text="Add applications to see statistics." />;
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={data} dataKey="count" nameKey="status" innerRadius="55%" outerRadius="85%" paddingAngle={3}>
          {data.map((d) => <Cell key={d.status} fill={STATUS_COLOR[d.status] || '#94a3b8'} />)}
        </Pie>
        <Tooltip />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function ScoreLine({ data, xKey = 'label', yKey = 'score', max = 10 }) {
  if (!data?.length) return <NoData text="Complete a mock interview to see your scores." />;
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
        <XAxis dataKey={xKey} tick={axis} tickLine={false} axisLine={false} />
        <YAxis tick={axis} tickLine={false} axisLine={false} domain={[0, max]} />
        <Tooltip />
        <Line type="monotone" dataKey={yKey} stroke="#6a45e8" strokeWidth={3} dot={{ r: 4, fill: '#6a45e8' }} connectNulls />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function ActivityBars({ data }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
        <XAxis dataKey="period" tick={axis} tickLine={false} axisLine={false} />
        <YAxis tick={axis} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip cursor={{ fill: '#f1f5f9' }} />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="topicsCompleted" name="Topics done" fill="#7c5cf0" radius={[6, 6, 0, 0]} />
        <Bar dataKey="applications" name="Applications" fill="#3b82f6" radius={[6, 6, 0, 0]} />
        <Bar dataKey="mockInterviews" name="Mock interviews" fill="#10b981" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function Ring({ value, size = 120, label }) {
  const r = 46, c = 2 * Math.PI * r;
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 110 110" width={size} height={size} className="-rotate-90">
        <circle cx="55" cy="55" r={r} fill="none" stroke="#e7defd" strokeWidth="10" />
        <circle cx="55" cy="55" r={r} fill="none" stroke="#6a45e8" strokeWidth="10" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (c * Math.min(value, 100)) / 100} />
      </svg>
      <div className="absolute text-center"><div className="text-2xl font-extrabold text-slate-900">{value}%</div>{label && <div className="text-[11px] text-slate-500">{label}</div>}</div>
    </div>
  );
}
