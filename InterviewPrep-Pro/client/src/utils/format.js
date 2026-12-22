export const fmtDate = (d) => (d ? new Date(d.length === 10 ? `${d}T00:00:00` : d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
export const fmtDateTime = (d) => (d ? new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '—');
export const toInputDate = (d) => (d ? String(d).slice(0, 10) : '');
export const toInputDateTime = (d) => {
  if (!d) return '';
  const x = new Date(d);
  return new Date(x.getTime() - x.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
export const timeAgo = (d) => {
  const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
};

export const CATEGORIES = ['JavaScript', 'React.js', 'Node.js', 'Express.js', 'MySQL', 'DSA', 'OOPs', 'HR'];
export const LEVELS = ['Fresher', '1-3 years', '3-5 years', '5+ years'];
export const STATUSES = ['Applied', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'];
export const STATUS_STYLE = {
  Applied: 'bg-blue-50 text-blue-700',
  Shortlisted: 'bg-amber-50 text-amber-700',
  'Interview Scheduled': 'bg-brand-100 text-brand-700',
  Selected: 'bg-emerald-50 text-emerald-700',
  Rejected: 'bg-red-50 text-red-600',
};
export const STATUS_COLOR = { Applied: '#3b82f6', Shortlisted: '#f59e0b', 'Interview Scheduled': '#7c5cf0', Selected: '#10b981', Rejected: '#ef4444' };
export const DIFF_STYLE = { Easy: 'bg-emerald-50 text-emerald-700', Medium: 'bg-amber-50 text-amber-700', Hard: 'bg-red-50 text-red-600' };
