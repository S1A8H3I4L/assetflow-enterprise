import { X } from 'lucide-react';

export default function Modal({ open, onClose, title, children, width = 'max-w-lg' }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4">
      <div className={`brut-panel w-full ${width} bg-white`}>
        <div className="flex items-center justify-between border-b-3 border-ink px-5 py-4">
          <h3 className="font-heading font-bold uppercase text-lg">{title}</h3>
          <button onClick={onClose} className="border-2 border-ink p-1 hover:bg-coral hover:text-white transition-colors">
            <X size={16} strokeWidth={3} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}
