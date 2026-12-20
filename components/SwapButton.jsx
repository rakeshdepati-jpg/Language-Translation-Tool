import React from 'react';
import { ArrowLeftRight } from 'lucide-react';

export function SwapButton({ onClick, disabled = false, rotated = false }) {
  return (
    <button
      type="button"
      className={`swap-btn ${rotated ? 'is-rotated' : ''}`}
      onClick={onClick}
      disabled={disabled}
      aria-label="Swap source and target languages"
      title={
        disabled
          ? 'Select a specific source language (or translate first) to swap'
          : 'Swap languages and text'
      }
    >
      <ArrowLeftRight size={18} strokeWidth={2.2} />
    </button>
  );
}
