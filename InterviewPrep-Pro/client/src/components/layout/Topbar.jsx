import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell, Menu, Search } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function Topbar({ onMenu }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [q, setQ] = useState('');
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    let alive = true;
    api.get('/notifications/unread-count').then((r) => alive && setUnread(r.data.unread)).catch(() => {});
    return () => { alive = false; };
  }, [location.pathname]);

  const submit = (e) => { e.preventDefault(); if (q.trim()) { navigate(`/questions?search=${encodeURIComponent(q.trim())}`); setQ(''); } };
  const avatar = user?.profile?.avatar;

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
      <button className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" onClick={onMenu} aria-label="Open menu"><Menu size={20} /></button>
      <form onSubmit={submit} className="relative max-w-md flex-1">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input value={q} onChange={(e) => setQ(e.target.value)} className="input !rounded-full bg-slate-50 pl-9" placeholder="Search interview questions…" aria-label="Search questions" />
      </form>
      <div className="ml-auto flex items-center gap-2">
        <Link to="/notifications" className="relative rounded-full p-2.5 text-slate-600 hover:bg-slate-100" aria-label={`Notifications, ${unread} unread`}>
          <Bell size={20} />
          {unread > 0 && <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">{unread > 9 ? '9+' : unread}</span>}
        </Link>
        <Link to="/profile" className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-3 hover:bg-slate-100">
          {avatar ? <img src={avatar} alt="" className="h-9 w-9 rounded-full object-cover" /> : <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-blue-500 text-sm font-bold text-white">{user?.name?.[0]?.toUpperCase()}</div>}
          <div className="hidden text-left leading-tight sm:block"><div className="text-sm font-semibold text-slate-800">{user?.name}</div><div className="text-xs text-slate-500">{user?.profile?.targetRole || 'Job seeker'}</div></div>
        </Link>
      </div>
    </header>
  );
}
