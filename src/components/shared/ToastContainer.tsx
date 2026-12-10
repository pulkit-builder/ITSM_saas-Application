import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useSaas } from '../../context/SaasContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useSaas();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex max-w-sm flex-col gap-2">
      {toasts.map((toast) => {
        const icon =
          toast.variant === 'success' ? (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          ) : toast.variant === 'error' ? (
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
          ) : (
            <Info className="h-5 w-5 shrink-0 text-indigo-600" />
          );

        const borderCls =
          toast.variant === 'success'
            ? 'border-emerald-200'
            : toast.variant === 'error'
              ? 'border-rose-200'
              : 'border-indigo-200';

        return (
          <div
            key={toast.id}
            className={`flex items-start gap-3 rounded-xl border ${borderCls} bg-white p-3.5 shadow-lg`}
          >
            {icon}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-900">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs leading-snug text-slate-600">{toast.description}</p>
              )}
            </div>
            <button
              onClick={() => dismissToast(toast.id)}
              className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
