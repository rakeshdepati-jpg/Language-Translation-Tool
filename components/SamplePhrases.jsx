import React from 'react';
import { Sparkles } from 'lucide-react';
import { SAMPLE_PHRASES } from '../constants/languages';

export function SamplePhrases({ onSelect, disabled = false }) {
  return (
    <div className="samples-card">
      <div className="samples-header">
        <Sparkles size={15} className="samples-icon" aria-hidden="true" />
        <span className="samples-title">Try a sample phrase</span>
      </div>
      <div className="samples-chips">
        {SAMPLE_PHRASES.map((phrase) => (
          <button
            key={phrase.label}
            type="button"
            className="sample-chip"
            onClick={() => onSelect(phrase)}
            disabled={disabled}
            title={phrase.text}
          >
            {phrase.label}
          </button>
        ))}
      </div>
    </div>
  );
}
