import { Bot, CheckCircle2 } from 'lucide-react';

const points = ['Personalised study plans with real progress tracking', 'AI mock interviews with instant scoring and feedback', 'Resume analyzer that finds missing skills for each job', 'One tracker for every application and interview date'];

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-navy-700 p-12 text-white lg:flex">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-500/30 blur-3xl" />
        <div className="absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="relative flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-blue-500"><Bot size={24} /></div>
          <span className="text-2xl font-extrabold">InterviewPrep Pro</span>
        </div>
        <div className="relative">
          <h2 className="max-w-md text-4xl font-extrabold leading-tight">Walk into every interview prepared.</h2>
          <ul className="mt-8 space-y-4">
            {points.map((p) => <li key={p} className="flex items-start gap-3 text-slate-200"><CheckCircle2 className="mt-0.5 shrink-0 text-brand-100" size={20} />{p}</li>)}
          </ul>
        </div>
        <p className="relative text-sm text-slate-400">Prepare. Practise. Get hired.</p>
      </div>
      <div className="flex items-center justify-center bg-white p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-blue-500 text-white"><Bot size={22} /></div>
            <span className="text-xl font-extrabold text-navy-900">InterviewPrep Pro</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">{title}</h1>
          <p className="mb-8 mt-2 text-slate-500">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
