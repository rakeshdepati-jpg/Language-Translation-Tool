import React from 'react';
import { CheckCircle2, Info, AlertCircle } from 'lucide-react';

export function Toast({ toast }) {
  if (!toast) return null;

  const icon =
    toast.type === 'error' ? (
      <AlertCircle size={16} />
    ) : toast.type === 'info' ? (
      <Info size={16} />
    ) : (
      <CheckCircle2 size={16} />
    );

  return (
    <div className={`toast toast-${toast.type || 'success'}`} role="status" aria-live="polite">
      <span className="toast-icon" aria-hidden="true">
        {icon}
      </span>
      <span>{toast.message}</span>
    </div>
  );
}
