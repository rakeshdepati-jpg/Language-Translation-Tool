import React from 'react';
import { Languages, Sun, Moon, History, Sparkles } from 'lucide-react';
import { PROVIDERS } from '../services/translationApi';

export function Header({
  theme,
  onToggleTheme,
  provider,
  onChangeProvider,
  historyCount,
  showHistory,
  onToggleHistory,
}) {
  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="brand">
          <div className="brand-icon" aria-hidden="true">
            <Languages size={22} strokeWidth={2.2} />
          </div>
          <div className="brand-text">
            <div className="brand-title-row">
              <span className="brand-name">LinguaFlow</span>
              <span className="brand-badge">
                <Sparkles size={11} />
                Live API
              </span>
            </div>
            <p className="brand-subtitle">Modern Language Translation Dashboard</p>
          </div>
        </div>

        <div className="provider-control" title="Choose translation API engine">
          <label htmlFor="provider-select" className="provider-label">
            API Engine
          </label>
          <select
            id="provider-select"
            className="provider-select"
            value={provider}
            onChange={(e) => onChangeProvider(e.target.value)}
            aria-label="Translation API engine"
          >
            {PROVIDERS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div className="header-controls">
          <button
            type="button"
            className={`icon-pill-btn ${showHistory ? 'is-active' : ''}`}
            onClick={onToggleHistory}
            aria-label="Toggle translation history"
            title="Recent translations"
          >
            <History size={17} />
            <span className="btn-label-desktop">History</span>
            {historyCount > 0 && <span className="count-badge">{historyCount}</span>}
          </button>

          <button
            type="button"
            className="icon-only-btn"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </div>
    </header>
  );
}
