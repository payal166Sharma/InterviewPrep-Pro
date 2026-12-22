import { NavLink } from 'react-router-dom';
import { BarChart3, Bell, Bot, Briefcase, FileText, GraduationCap, LayoutDashboard, LogOut, MessagesSquare, Mic, Sparkles, UserCircle, X, BookOpen } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/study-plan', label: 'Study Plan', icon: GraduationCap },
  { to: '/questions', label: 'Question Bank', icon: BookOpen },
  { to: '/ai-prep', label: 'AI Interview Prep', icon: Sparkles },
  { to: '/resume', label: 'Resume Analyzer', icon: FileText },
  { to: '/mock-interview', label: 'Mock Interview', icon: Mic },
  { to: '/applications', label: 'Applications', icon: Briefcase },
  { to: '/assistant', label: 'Career Assistant', icon: MessagesSquare },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/profile', label: 'Profile & Settings', icon: UserCircle },
];

export default function Sidebar({ open, onClose }) {
  const { logout } = useAuth();
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-navy-950/50 lg:hidden" onClick={onClose} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-navy-900 text-slate-300 transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-16 items-center justify-between px-5">
          <div className="flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-blue-500 text-white"><Bot size={20} /></div>
            <span className="text-lg font-extrabold tracking-tight text-white">InterviewPrep <span className="text-brand-100">Pro</span></span>
          </div>
          <button className="rounded-lg p-1 hover:bg-navy-800 lg:hidden" onClick={onClose} aria-label="Close menu"><X size={18} /></button>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} onClick={onClose}
              className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${isActive ? 'bg-gradient-to-r from-brand-600 to-blue-600 text-white shadow-md' : 'hover:bg-navy-800 hover:text-white'}`}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-navy-700 p-3">
          <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-navy-800 hover:text-white"><LogOut size={18} /> Log out</button>
        </div>
      </aside>
    </>
  );
}
