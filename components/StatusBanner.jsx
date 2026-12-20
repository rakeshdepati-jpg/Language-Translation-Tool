import React from 'react';
import { AlertCircle, Info, RotateCcw, X } from 'lucide-react';

export function StatusBanner({ type = 'error', message, onRetry, onDismiss }) {
  if (!message) return null;

  const isError = type === 'error';

  return (
    <div
      className={`status-banner ${isError ? 'is-error' : 'is-info'}`}
      role={isError ? 'alert' : 'status'}
      aria-live="polite"
    >
      <div className="status-banner-icon" aria-hidden="true">
        {isError ? <AlertCircle size={18} /> : <Info size={18} />}
      </div>
      <p className="status-banner-text">{message}</p>
      <div className="status-banner-actions">
        {onRetry && (
          <button type="button" className="banner-action-btn" onClick={onRetry}>
            <RotateCcw size={14} />
            Retry
          </button>
        )}
        {onDismiss && (
          <button
            type="button"
            className="banner-dismiss-btn"
            onClick={onDismiss}
            aria-label="Dismiss message"
          >
            <X size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
