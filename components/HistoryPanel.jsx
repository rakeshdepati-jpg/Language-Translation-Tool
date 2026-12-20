import React from 'react';
import { Clock, ArrowRight, Trash2, Copy, CornerUpLeft } from 'lucide-react';
import { getLanguageByCode } from '../constants/languages';

function formatRelativeTime(timestamp) {
  const diffSec = Math.floor((Date.now() - timestamp) / 1000);
  if (diffSec < 15) return 'Just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return new Date(timestamp).toLocaleDateString();
}

export function HistoryPanel({ items, onRestore, onCopy, onDelete, onClearAll }) {
  return (
    <section className="history-card" aria-label="Recent translations">
      <div className="history-header">
        <div className="history-title-group">
          <Clock size={18} className="history-icon" aria-hidden="true" />
          <h2 className="history-title">Recent Translations</h2>
          <span className="history-count-pill">{items.length}</span>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            className="history-clear-btn"
            onClick={onClearAll}
            title="Clear all saved history"
          >
            <Trash2 size={14} />
            Clear All
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="history-empty">
          <p>Your recent translations will appear here automatically.</p>
        </div>
      ) : (
        <div className="history-list">
          {items.map((item) => {
            const srcLang = getLanguageByCode(item.detectedLanguage || item.sourceLang);
            const tgtLang = getLanguageByCode(item.targetLang);

            return (
              <article key={item.id} className="history-item">
                <div className="history-item-meta">
                  <span className="history-lang-pair">
                    {srcLang?.name || item.sourceLang}
                    <ArrowRight size={13} aria-hidden="true" />
                    {tgtLang?.name || item.targetLang}
                  </span>
                  <span className="history-time">
                    {formatRelativeTime(item.timestamp)}
                  </span>
                </div>

                <div className="history-item-body">
                  <p className="history-source-text">{item.sourceText}</p>
                  <p className="history-target-text">{item.translatedText}</p>
                </div>

                <div className="history-item-actions">
                  <button
                    type="button"
                    className="history-action-btn"
                    onClick={() => onRestore(item)}
                    title="Load this translation into editor"
                  >
                    <CornerUpLeft size={14} />
                    Load
                  </button>
                  <button
                    type="button"
                    className="history-action-btn"
                    onClick={() => onCopy(item.translatedText)}
                    title="Copy translated text"
                  >
                    <Copy size={14} />
                    Copy
                  </button>
                  <button
                    type="button"
                    className="history-action-btn is-danger"
                    onClick={() => onDelete(item.id)}
                    aria-label="Delete history item"
                    title="Remove from history"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
