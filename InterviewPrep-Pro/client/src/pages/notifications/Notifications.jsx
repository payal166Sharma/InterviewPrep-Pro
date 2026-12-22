import { Bell, BookOpen, CalendarClock, Check, CheckCheck, Info, Send, Trash2 } from 'lucide-react';
import api, { errMsg } from '../../services/api';
import useFetch from '../../hooks/useFetch';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/common/PageHeader';
import { EmptyState, ErrorState, Spinner } from '../../components/common/States';
import { timeAgo } from '../../utils/format';

const ICON = { interview: [CalendarClock, 'bg-brand-100 text-brand-700'], study: [BookOpen, 'bg-amber-50 text-amber-600'], followup: [Send, 'bg-blue-50 text-blue-600'], info: [Info, 'bg-slate-100 text-slate-600'] };

export default function Notifications() {
  const toast = useToast();
  const { data, loading, error, reload } = useFetch('/notifications');
  const act = async (fn, msg) => { try { await fn(); if (msg) toast.success(msg); reload(); } catch (e) { toast.error(errMsg(e)); } };

  return (
    <>
      <PageHeader title="Notifications" subtitle="Interview reminders, study deadlines and follow-ups." actions={data?.unread > 0 && <button className="btn-outline" onClick={() => act(() => api.patch('/notifications/read-all'), 'All marked as read.')}><CheckCheck size={16} /> Mark all as read</button>} />
      {loading && !data ? <Spinner /> : error ? <ErrorState message={error} onRetry={reload} /> : data.notifications.length === 0 ? (
        <EmptyState icon={Bell} title="You're all caught up" text="Reminders for interviews, study deadlines and follow-ups will show up here." />
      ) : (
        <ul className="space-y-3">
          {data.notifications.map((n) => {
            const [Icon, tone] = ICON[n.type] || ICON.info;
            return (
              <li key={n.id} className={`card flex items-start gap-4 !p-4 ${n.isRead ? 'opacity-75' : 'border-brand-500/30'}`}>
                <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${tone}`}><Icon size={18} /></div>
                <div className="min-w-0 flex-1"><p className="font-semibold text-slate-900">{n.title}{!n.isRead && <span className="ml-2 inline-block h-2 w-2 rounded-full bg-brand-500" aria-label="Unread" />}</p><p className="mt-0.5 text-sm text-slate-600">{n.message}</p><p className="mt-1 text-xs text-slate-400">{timeAgo(n.createdAt)}</p></div>
                <div className="flex gap-2">
                  {!n.isRead && <button className="btn-outline btn-sm" aria-label="Mark as read" onClick={() => act(() => api.patch(`/notifications/${n.id}/read`))}><Check size={14} /></button>}
                  <button className="btn-danger btn-sm" aria-label="Delete notification" onClick={() => act(() => api.delete(`/notifications/${n.id}`), 'Notification deleted.')}><Trash2 size={14} /></button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
