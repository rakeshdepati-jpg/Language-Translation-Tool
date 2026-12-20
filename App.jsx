import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ArrowRight, Loader2, Trash2, Globe2, Zap, ShieldCheck } from 'lucide-react';
import { Header } from './components/Header';
import { LanguageSelector } from './components/LanguageSelector';
import { SwapButton } from './components/SwapButton';
import { TextPanel } from './components/TextPanel';
import { StatusBanner } from './components/StatusBanner';
import { SamplePhrases } from './components/SamplePhrases';
import { HistoryPanel } from './components/HistoryPanel';
import { Toast } from './components/Toast';
import {
  SOURCE_LANGUAGES,
  TARGET_LANGUAGES,
  getLanguageByCode,
} from './constants/languages';
import { translateText } from './services/translationApi';

const STORAGE_KEYS = {
  theme: 'linguaflow_theme',
  history: 'linguaflow_history',
  provider: 'linguaflow_provider',
  sourceLang: 'linguaflow_source_lang',
  targetLang: 'linguaflow_target_lang',
};

const QUICK_TARGET_CODES = ['te', 'hi', 'ta', 'kn', 'es', 'fr', 'ja'];
const MAX_HISTORY_ITEMS = 12;

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

async function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  // Fallback for non-HTTPS or restricted browser contexts
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();
  const success = document.execCommand('copy');
  document.body.removeChild(textarea);
  if (!success) {
    throw new Error('Could not copy text to clipboard.');
  }
}

export default function App() {
  const [theme, setTheme] = useState(() => {
    const saved = loadFromStorage(STORAGE_KEYS.theme, null);
    if (saved === 'dark' || saved === 'light') return saved;
    return 'light';
  });

  const [provider, setProvider] = useState(() => loadFromStorage(STORAGE_KEYS.provider, 'auto'));
  const [sourceLang, setSourceLang] = useState(() => loadFromStorage(STORAGE_KEYS.sourceLang, 'en'));
  const [targetLang, setTargetLang] = useState(() => loadFromStorage(STORAGE_KEYS.targetLang, 'te'));

  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [detectedLang, setDetectedLang] = useState(null);
  const [providerUsed, setProviderUsed] = useState('');
  const [usedFallback, setUsedFallback] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState(null); // { type: 'error' | 'info', message: string }
  const [isCopied, setIsCopied] = useState(false);
  const [swapRotated, setSwapRotated] = useState(false);
  const [speakingSide, setSpeakingSide] = useState(null); // 'source' | 'target' | null

  const [history, setHistory] = useState(() => loadFromStorage(STORAGE_KEYS.history, []));
  const [showHistory, setShowHistory] = useState(true);
  const [toast, setToast] = useState(null);

  const abortControllerRef = useRef(null);
  const toastTimerRef = useRef(null);
  const copyTimerRef = useRef(null);

  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  // Apply theme to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(theme));
    } catch {
      // Ignore storage quota errors
    }
  }, [theme]);

  // Persist user preferences
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.provider, JSON.stringify(provider));
      localStorage.setItem(STORAGE_KEYS.sourceLang, JSON.stringify(sourceLang));
      localStorage.setItem(STORAGE_KEYS.targetLang, JSON.stringify(targetLang));
    } catch {
      // Ignore storage quota errors
    }
  }, [provider, sourceLang, targetLang]);

  // Persist translation history
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  // Clean up pending requests, timers, and speech on unmount
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      clearTimeout(toastTimerRef.current);
      clearTimeout(copyTimerRef.current);
      if (speechSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [speechSupported]);

  const showToast = useCallback((message, type = 'success') => {
    clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const stopSpeaking = useCallback(() => {
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    setSpeakingSide(null);
  }, [speechSupported]);

  const handleTranslate = useCallback(
    async (overrides = {}) => {
      const textToTranslate = overrides.text ?? sourceText;
      const src = overrides.sourceLang ?? sourceLang;
      const tgt = overrides.targetLang ?? targetLang;
      const engine = overrides.provider ?? provider;

      if (!textToTranslate.trim()) {
        setStatus({
          type: 'error',
          message: 'Please enter some text before clicking Translate.',
        });
        return;
      }

      stopSpeaking();
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setIsLoading(true);
      setStatus(null);
      setIsCopied(false);

      try {
        const result = await translateText({
          text: textToTranslate,
          sourceLang: src,
          targetLang: tgt,
          provider: engine,
          signal: controller.signal,
        });

        setTranslatedText(result.translatedText);
        setDetectedLang(result.detectedLanguage);
        setProviderUsed(result.providerUsed);
        setUsedFallback(Boolean(result.usedFallback));

        if (result.sameLanguage) {
          setStatus({
            type: 'info',
            message: 'Source and target languages are identical. Choose a different target language to translate.',
          });
        } else if (result.usedFallback) {
          setStatus({
            type: 'info',
            message: `Primary API was unavailable — translated smoothly via ${result.providerUsed}.`,
          });
        }

        // Save valid translations to history
        if (!result.sameLanguage && result.translatedText.trim()) {
          const entry = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            sourceText: textToTranslate.trim(),
            translatedText: result.translatedText.trim(),
            sourceLang: src,
            detectedLanguage: result.detectedLanguage || src,
            targetLang: tgt,
            providerUsed: result.providerUsed,
            timestamp: Date.now(),
          };

          setHistory((prev) => {
            const filtered = prev.filter(
              (item) =>
                !(
                  item.sourceText === entry.sourceText &&
                  item.targetLang === entry.targetLang &&
                  item.sourceLang === entry.sourceLang
                )
            );
            return [entry, ...filtered].slice(0, MAX_HISTORY_ITEMS);
          });
        }
      } catch (error) {
        if (error.name === 'AbortError') return;
        setTranslatedText('');
        setProviderUsed('');
        setUsedFallback(false);
        setStatus({
          type: 'error',
          message: error.message || 'Translation failed. Please check your internet connection and try again.',
        });
      } finally {
        if (abortControllerRef.current === controller) {
          setIsLoading(false);
        }
      }
    },
    [sourceText, sourceLang, targetLang, provider, stopSpeaking]
  );

  const handleSwapLanguages = () => {
    const resolvedSource = sourceLang === 'auto' ? detectedLang : sourceLang;
    if (!resolvedSource || resolvedSource === 'auto') {
      showToast('Select a source language or translate first to swap.', 'info');
      return;
    }

    // Validate resolved source exists in target list
    const nextTarget = TARGET_LANGUAGES.some((l) => l.code === resolvedSource)
      ? resolvedSource
      : resolvedSource.split('-')[0];

    stopSpeaking();
    setSwapRotated((prev) => !prev);
    setSourceLang(targetLang);
    setTargetLang(nextTarget);
    setSourceText(translatedText);
    setTranslatedText(sourceText);
    setDetectedLang(null);
    setProviderUsed('');
    setUsedFallback(false);
    setStatus(null);
    setIsCopied(false);

    const oldSourceName = getLanguageByCode(resolvedSource)?.name || resolvedSource;
    const oldTargetName = getLanguageByCode(targetLang)?.name || targetLang;
    showToast(`Swapped: ${oldTargetName} → ${oldSourceName}`, 'info');
  };

  const handleClear = () => {
    abortControllerRef.current?.abort();
    stopSpeaking();
    setSourceText('');
    setTranslatedText('');
    setDetectedLang(null);
    setProviderUsed('');
    setUsedFallback(false);
    setStatus(null);
    setIsCopied(false);
    setIsLoading(false);
    showToast('Cleared both text areas', 'info');
  };

  const handleCopy = async (textToCopy = translatedText, showButtonTick = true) => {
    if (!textToCopy?.trim()) return;
    try {
      await copyToClipboard(textToCopy);
      if (showButtonTick) {
        setIsCopied(true);
        clearTimeout(copyTimerRef.current);
        copyTimerRef.current = setTimeout(() => setIsCopied(false), 2000);
      }
      showToast('Translated text copied to clipboard!');
    } catch {
      showToast('Unable to copy text. Please copy manually.', 'error');
    }
  };

  const handleSpeak = (side) => {
    if (!speechSupported) return;

    if (speakingSide === side) {
      stopSpeaking();
      return;
    }

    const text = side === 'source' ? sourceText : translatedText;
    if (!text.trim()) return;

    const langCode = side === 'source' ? (sourceLang === 'auto' ? detectedLang || 'en' : sourceLang) : targetLang;
    const langInfo = getLanguageByCode(langCode);

    stopSpeaking();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = langInfo?.speechCode || langCode;
    utterance.rate = 0.95;

    utterance.onend = () => setSpeakingSide(null);
    utterance.onerror = () => {
      setSpeakingSide(null);
      showToast('Audio playback is unavailable for this language on your device.', 'info');
    };

    setSpeakingSide(side);
    window.speechSynthesis.speak(utterance);
  };

  const handleSampleSelect = (phrase) => {
    setSourceLang(phrase.sourceLang);
    setSourceText(phrase.text);
    setStatus(null);
    handleTranslate({ text: phrase.text, sourceLang: phrase.sourceLang });
  };

  const handleQuickTarget = (code) => {
    setTargetLang(code);
    setStatus(null);
    if (sourceText.trim()) {
      handleTranslate({ targetLang: code });
    }
  };

  const handleRestoreHistory = (item) => {
    stopSpeaking();
    setSourceLang(item.sourceLang || 'auto');
    setTargetLang(item.targetLang);
    setSourceText(item.sourceText);
    setTranslatedText(item.translatedText);
    setDetectedLang(item.detectedLanguage || null);
    setProviderUsed(item.providerUsed || '');
    setUsedFallback(false);
    setStatus(null);
    setIsCopied(false);
    showToast('Loaded translation from history', 'info');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteHistory = (id) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearHistory = () => {
    setHistory([]);
    showToast('Translation history cleared', 'info');
  };

  const handleSourceKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleTranslate();
    }
  };

  const canSwap = (sourceLang !== 'auto' || Boolean(detectedLang)) && !isLoading;

  return (
    <div className="app-shell">
      <div className="bg-ambient" aria-hidden="true" />

      <Header
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        provider={provider}
        onChangeProvider={setProvider}
        historyCount={history.length}
        showHistory={showHistory}
        onToggleHistory={() => setShowHistory((prev) => !prev)}
      />

      <main className="main-container">
        <section className="hero-strip">
          <div className="hero-copy">
            <h1 className="hero-title">
              Translate text across <span className="gradient-text">32+ languages</span> instantly
            </h1>
            <p className="hero-subtitle">
              Real-time translations powered by live APIs — supporting English, Telugu, Hindi, Tamil, Kannada, and popular world languages.
            </p>
          </div>

          <div className="hero-highlights" aria-label="Key capabilities">
            <div className="highlight-pill">
              <Zap size={14} aria-hidden="true" />
              <span>Real-time API</span>
            </div>
            <div className="highlight-pill">
              <Globe2 size={14} aria-hidden="true" />
              <span>Indic & Global</span>
            </div>
            <div className="highlight-pill">
              <ShieldCheck size={14} aria-hidden="true" />
              <span>No Key Needed</span>
            </div>
          </div>
        </section>

        {/* Main Translator Dashboard Card */}
        <section className="translator-card" aria-label="Language translator">
          {/* Language Selection Toolbar */}
          <div className="language-toolbar">
            <LanguageSelector
              id="source-language-select"
              label="Source Language"
              value={sourceLang}
              onChange={(code) => {
                setSourceLang(code);
                setDetectedLang(null);
                setStatus(null);
              }}
              languages={SOURCE_LANGUAGES}
              detectedCode={detectedLang}
            />

            <div className="swap-slot">
              <SwapButton
                onClick={handleSwapLanguages}
                disabled={!canSwap}
                rotated={swapRotated}
              />
            </div>

            <LanguageSelector
              id="target-language-select"
              label="Target Language"
              value={targetLang}
              onChange={(code) => {
                setTargetLang(code);
                setStatus(null);
              }}
              languages={TARGET_LANGUAGES}
            />
          </div>

          {/* Quick Target Chips */}
          <div className="quick-targets-bar" aria-label="Quick target languages">
            <span className="quick-targets-label">Quick target:</span>
            <div className="quick-targets-list">
              {QUICK_TARGET_CODES.map((code) => {
                const lang = getLanguageByCode(code);
                if (!lang) return null;
                const active = targetLang === code;
                return (
                  <button
                    key={code}
                    type="button"
                    className={`quick-lang-chip ${active ? 'is-active' : ''}`}
                    onClick={() => handleQuickTarget(code)}
                  >
                    <span>{lang.name}</span>
                    <span className="quick-lang-native">{lang.nativeName}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Status / Error Banner */}
          {status && (
            <div className="banner-container">
              <StatusBanner
                type={status.type}
                message={status.message}
                onRetry={status.type === 'error' && sourceText.trim() ? () => handleTranslate() : null}
                onDismiss={() => setStatus(null)}
              />
            </div>
          )}

          {/* Dual Input / Output Panels */}
          <div className="panels-grid">
            <TextPanel
              mode="source"
              langCode={sourceLang}
              detectedLangCode={detectedLang}
              value={sourceText}
              onChange={(val) => {
                setSourceText(val);
                if (status?.type === 'error' && val.trim()) {
                  setStatus(null);
                }
              }}
              onKeyDown={handleSourceKeyDown}
              placeholder="Type or paste text here to translate..."
              onClear={handleClear}
              onSpeak={() => handleSpeak('source')}
              isSpeaking={speakingSide === 'source'}
              speechSupported={speechSupported}
            />

            <TextPanel
              mode="target"
              langCode={targetLang}
              value={translatedText}
              placeholder="Your translated text will appear here..."
              isLoading={isLoading}
              onCopy={() => handleCopy(translatedText, true)}
              isCopied={isCopied}
              onSpeak={() => handleSpeak('target')}
              isSpeaking={speakingSide === 'target'}
              speechSupported={speechSupported}
              providerUsed={providerUsed}
              usedFallback={usedFallback}
            />
          </div>

          {/* Primary Action Footer */}
          <div className="action-footer">
            <div className="shortcut-hint">
              Tip: Press <kbd>Ctrl</kbd> + <kbd>Enter</kbd> to translate quickly
            </div>

            <div className="action-buttons-group">
              <button
                type="button"
                className="btn-secondary"
                onClick={handleClear}
                disabled={!sourceText && !translatedText && !status}
              >
                <Trash2 size={16} />
                <span>Clear</span>
              </button>

              <button
                type="button"
                className="btn-primary"
                onClick={() => handleTranslate()}
                disabled={isLoading || !sourceText.trim()}
              >
                {isLoading ? (
                  <>
                    <Loader2 size={17} className="spin-icon" />
                    <span>Translating...</span>
                  </>
                ) : (
                  <>
                    <span>Translate</span>
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Bottom Dashboard Section */}
        <div className={`dashboard-bottom ${showHistory ? 'has-history' : ''}`}>
          <SamplePhrases onSelect={handleSampleSelect} disabled={isLoading} />
          {showHistory && (
            <HistoryPanel
              items={history}
              onRestore={handleRestoreHistory}
              onCopy={(text) => handleCopy(text, false)}
              onDelete={handleDeleteHistory}
              onClearAll={handleClearHistory}
            />
          )}
        </div>
      </main>

      <footer className="app-footer">
        <p>
          <strong>LinguaFlow</strong> — Built with React.js & Vite • Live translation via Google Translate &amp; MyMemory API
        </p>
      </footer>

      <Toast toast={toast} />
    </div>
  );
}
