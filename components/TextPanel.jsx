import React from 'react';
import { Copy, Check, Volume2, VolumeX, X, Loader2 } from 'lucide-react';
import { MAX_CHARACTERS, getLanguageByCode, isRtlLanguage } from '../constants/languages';

export function TextPanel({
  mode, // 'source' | 'target'
  langCode,
  detectedLangCode = null,
  value,
  onChange,
  onKeyDown,
  placeholder,
  isLoading = false,
  onCopy,
  isCopied = false,
  onClear,
  onSpeak,
  isSpeaking = false,
  speechSupported = false,
  providerUsed = '',
  usedFallback = false,
}) {
  const isSource = mode === 'source';
  const activeLang = getLanguageByCode(isSource && langCode === 'auto' ? detectedLangCode || 'auto' : langCode);
  const rtl = isRtlLanguage(isSource && langCode === 'auto' ? detectedLangCode : langCode);
  const charCount = value.length;
  const nearLimit = charCount > MAX_CHARACTERS * 0.85;
  const atLimit = charCount >= MAX_CHARACTERS;
  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0;

  return (
    <div className={`text-panel ${isSource ? 'is-source' : 'is-target'} ${isLoading ? 'is-loading' : ''}`}>
      <div className="panel-top-row">
        <div className="panel-heading">
          <span className="panel-role-tag">{isSource ? 'Original Text' : 'Translation'}</span>
          {activeLang && (
            <span className="panel-lang-native">
              {activeLang.name}
              {activeLang.nativeName && activeLang.nativeName !== activeLang.name && activeLang.group !== 'detect'
                ? ` (${activeLang.nativeName})`
                : ''}
            </span>
          )}
        </div>

        <div className="panel-top-actions">
          {isSource && value && (
            <button
              type="button"
              className="panel-mini-btn"
              onClick={onClear}
              aria-label="Clear source text"
              title="Clear text"
            >
              <X size={15} />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      <div className="panel-body">
        {isSource ? (
          <textarea
            id="source-text-input"
            className={`panel-textarea ${rtl ? 'is-rtl' : ''}`}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={placeholder}
            maxLength={MAX_CHARACTERS}
            spellCheck="true"
            dir={rtl ? 'rtl' : 'ltr'}
            aria-label="Text to translate"
          />
        ) : (
          <div className="panel-output-wrapper">
            {isLoading ? (
              <div className="loading-state" role="status" aria-live="polite">
                <div className="loading-header">
                  <Loader2 size={18} className="spin-icon" />
                  <span>Translating into {activeLang?.name || 'target language'}...</span>
                </div>
                <div className="skeleton-lines" aria-hidden="true">
                  <div className="skeleton-line w-90" />
                  <div className="skeleton-line w-75" />
                  <div className="skeleton-line w-55" />
                </div>
              </div>
            ) : value ? (
              <div
                id="translated-text-output"
                className={`panel-output-text ${rtl ? 'is-rtl' : ''}`}
                dir={rtl ? 'rtl' : 'ltr'}
                aria-label="Translated text"
                aria-live="polite"
              >
                {value}
              </div>
            ) : (
              <p className="panel-placeholder">{placeholder}</p>
            )}
          </div>
        )}
      </div>

      <div className="panel-footer">
        <div className="panel-stats">
          {isSource ? (
            <>
              <span className={`char-counter ${nearLimit ? 'is-warning' : ''} ${atLimit ? 'is-limit' : ''}`}>
                {charCount.toLocaleString()} / {MAX_CHARACTERS.toLocaleString()}
              </span>
              {wordCount > 0 && (
                <span className="word-counter">
                  • {wordCount} {wordCount === 1 ? 'word' : 'words'}
                </span>
              )}
            </>
          ) : providerUsed && value ? (
            <span className="provider-tag" title={usedFallback ? 'Automatically switched to fallback API' : 'Live translation response'}>
              <span className="live-dot" aria-hidden="true" />
              via {providerUsed}
              {usedFallback ? ' (fallback)' : ''}
            </span>
          ) : (
            <span className="panel-hint">Ready for live translation</span>
          )}
        </div>

        <div className="panel-action-buttons">
          {speechSupported && (
            <button
              type="button"
              className={`panel-icon-btn ${isSpeaking ? 'is-active' : ''}`}
              onClick={onSpeak}
              disabled={!value.trim() || isLoading}
              aria-label={isSpeaking ? 'Stop speaking' : `Listen to ${isSource ? 'source' : 'translated'} text`}
              title={isSpeaking ? 'Stop audio' : 'Listen'}
            >
              {isSpeaking ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
          )}

          {!isSource && (
            <button
              type="button"
              className={`copy-btn ${isCopied ? 'is-copied' : ''}`}
              onClick={onCopy}
              disabled={!value.trim() || isLoading}
              aria-label="Copy translated text"
              title="Copy translated text"
            >
              {isCopied ? (
                <>
                  <Check size={15} />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy size={15} />
                  <span>Copy</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
