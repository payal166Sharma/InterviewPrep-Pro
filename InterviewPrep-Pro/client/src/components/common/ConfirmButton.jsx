import { useState } from 'react';
import Modal from './Modal';

// Delete button that asks "are you sure?" first
export default function ConfirmButton({ onConfirm, children, message = 'This cannot be undone.', className = 'btn-danger btn-sm', title = 'Delete this item?', label }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const run = async () => { setBusy(true); try { await onConfirm(); } finally { setBusy(false); setOpen(false); } };
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)} aria-label={label}>{children}</button>
      {open && (
        <Modal title={title} onClose={() => setOpen(false)}>
          <p className="mb-5 text-sm text-slate-600">{message}</p>
          <div className="flex justify-end gap-2">
            <button className="btn-outline" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn bg-red-600 text-white hover:bg-red-700" onClick={run} disabled={busy}>{busy ? 'Deleting…' : 'Delete'}</button>
          </div>
        </Modal>
      )}
    </>
  );
}
