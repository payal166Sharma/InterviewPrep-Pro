import { useEffect, useRef, useState } from 'react';
import { Bot, Send, Trash2, User } from 'lucide-react';
import api, { errMsg } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/common/PageHeader';
import { AIBadge, Spinner } from '../../components/common/States';

const SUGGESTIONS = ['Which job roles suit a fresher in web development?', 'Give me a skill roadmap for the next 8 weeks', 'How should I prepare for HR interview questions?', 'What career path can I follow after full-stack development?'];

export default function Assistant() {
  const toast = useToast();
  const [messages, setMessages] = useState(null);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { api.get('/assistant').then((r) => setMessages(r.data.messages)).catch((e) => { toast.error(errMsg(e)); setMessages([]); }); }, []); // eslint-disable-line
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, sending]);

  const send = async (msg) => {
    const content = (msg ?? text).trim();
    if (!content || sending) return;
    setText(''); setSending(true);
    setMessages((m) => [...m, { id: `tmp-${Date.now()}`, role: 'user', content }]);
    try { const { data } = await api.post('/assistant', { message: content }); setMessages((m) => [...m.filter((x) => !String(x.id).startsWith('tmp-')), ...data.messages]); }
    catch (e) { toast.error(errMsg(e)); setMessages((m) => m.filter((x) => !String(x.id).startsWith('tmp-'))); setText(content); }
    finally { setSending(false); }
  };
  const clear = async () => { try { await api.delete('/assistant'); setMessages([]); } catch (e) { toast.error(errMsg(e)); } };

  if (!messages) return <Spinner />;
  return (
    <>
      <PageHeader title="Career Assistant" subtitle="Ask about roles, skills, career paths and interview guidance." actions={messages.length > 0 && <button className="btn-outline btn-sm" onClick={clear}><Trash2 size={14} /> Clear chat</button>} />
      <div className="card flex h-[calc(100vh-15rem)] min-h-[26rem] flex-col !p-0">
        <div className="flex-1 space-y-4 overflow-y-auto p-5" aria-live="polite">
          {messages.length === 0 && (
            <div className="mx-auto max-w-lg py-8 text-center"><div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-brand-100 text-brand-700"><Bot /></div><p className="font-bold text-slate-900">How can I help your career today?</p>
              <div className="mt-4 grid gap-2">{SUGGESTIONS.map((s) => <button key={s} onClick={() => send(s)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-left text-sm hover:border-brand-500 hover:bg-brand-50">{s}</button>)}</div></div>
          )}
          {messages.map((m) => (
            <div key={m.id} className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${m.role === 'user' ? 'bg-navy-900 text-white' : 'bg-brand-100 text-brand-700'}`}>{m.role === 'user' ? <User size={16} /> : <Bot size={16} />}</div>
              <div className={`max-w-[80%] ${m.role === 'user' ? 'items-end' : ''}`}>
                <div className={`whitespace-pre-line rounded-2xl px-4 py-3 text-sm ${m.role === 'user' ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-800'}`}>{m.content}</div>
                {m.role === 'assistant' && <div className="mt-1"><AIBadge isMock={m.isMock} /></div>}
              </div>
            </div>
          ))}
          {sending && <div className="flex items-center gap-2 text-sm text-slate-500"><Bot size={16} /> Thinking…</div>}
          <div ref={endRef} />
        </div>
        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2 border-t border-slate-100 p-3">
          <input className="input" value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} placeholder="Ask a career question…" aria-label="Message" />
          <button className="btn-primary" disabled={sending || !text.trim()} aria-label="Send"><Send size={16} /></button>
        </form>
      </div>
    </>
  );
}
