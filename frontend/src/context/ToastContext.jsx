import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { CheckCircle2, XCircle, Info, AlertTriangle, X } from 'lucide-react';

const ToastContext = createContext(null);

const ICONS = {
  success: { Icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-50', border: 'border-emerald-200' },
  error:   { Icon: XCircle,      color: 'text-red-500',     bg: 'bg-red-50',     border: 'border-red-200' },
  info:    { Icon: Info,         color: 'text-blue-500',    bg: 'bg-blue-50',    border: 'border-blue-200' },
  warning: { Icon: AlertTriangle, color: 'text-amber-500',  bg: 'bg-amber-50',   border: 'border-amber-200' },
};

let idSeq = 0;

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const show = useCallback((type, message, opts = {}) => {
    const id = ++idSeq;
    const duration = opts.duration ?? 3500;
    setToasts((prev) => [...prev, { id, type, message, duration }]);
    if (duration > 0) setTimeout(() => remove(id), duration);
    return id;
  }, [remove]);

  const toast = {
    success: (msg, opts) => show('success', msg, opts),
    error:   (msg, opts) => show('error',   msg, opts),
    info:    (msg, opts) => show('info',    msg, opts),
    warning: (msg, opts) => show('warning', msg, opts),
    dismiss: remove,
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="fixed top-6 right-6 z-[9999] flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onClose={() => remove(t.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
};

const ToastItem = ({ toast, onClose }) => {
  const { Icon, color, bg, border } = ICONS[toast.type] || ICONS.info;
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  return (
    <div
      className={`pointer-events-auto flex items-start gap-3 min-w-[280px] max-w-sm ${bg} ${border} border rounded-xl shadow-lg shadow-black/5 px-4 py-3 font-['Prompt'] transition-all duration-300 ${mounted ? 'translate-x-0 opacity-100' : 'translate-x-6 opacity-0'}`}
      role="alert"
    >
      <Icon size={20} className={`${color} shrink-0 mt-0.5`} />
      <p className="flex-1 text-sm text-zinc-800 leading-relaxed">{toast.message}</p>
      <button onClick={onClose} className="text-zinc-400 hover:text-zinc-700 shrink-0 transition-colors">
        <X size={16} />
      </button>
    </div>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
};
