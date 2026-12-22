import { AlertTriangle, Inbox, Loader2, Sparkles, FlaskConical } from 'lucide-react';

export const Spinner = ({ label = 'Loading…' }) => (
  <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500" role="status">
    <Loader2 className="animate-spin" size={18} /> {label}
  </div>
);

export const ErrorState = ({ message, onRetry }) => (
  <div className="card flex flex-col items-center gap-3 py-10 text-center">
    <AlertTriangle className="text-red-500" />
    <p className="max-w-md text-sm text-slate-600">{message}</p>
    {onRetry && <button className="btn-outline btn-sm" onClick={onRetry}>Try again</button>}
  </div>
);

export const EmptyState = ({ title, text, action, icon: Icon = Inbox }) => (
  <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center">
    <Icon className="text-slate-400" size={28} />
    <h3 className="font-semibold text-slate-800">{title}</h3>
    {text && <p className="max-w-sm text-sm text-slate-500">{text}</p>}
    {action}
  </div>
);

// Clearly distinguishes real AI output from built-in mock output
export const AIBadge = ({ isMock }) =>
  isMock ? (
    <span className="badge gap-1 bg-amber-50 text-amber-700" title="No AI key configured, so this is a built-in sample response."><FlaskConical size={12} /> Mock response</span>
  ) : (
    <span className="badge gap-1 bg-emerald-50 text-emerald-700"><Sparkles size={12} /> Live AI</span>
  );

export const Badge = ({ className = '', children }) => <span className={`badge ${className}`}>{children}</span>;
