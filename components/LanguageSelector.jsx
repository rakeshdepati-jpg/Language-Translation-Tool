import React from 'react';
import { ChevronDown } from 'lucide-react';
import { getLanguageByCode } from '../constants/languages';

export function LanguageSelector({
  id,
  label,
  value,
  onChange,
  languages,
  disabled = false,
  detectedCode = null,
}) {
  const autoOption = languages.find((lang) => lang.group === 'detect');
  const popularOptions = languages.filter((lang) => lang.group === 'popular');
  const indianOptions = languages.filter((lang) => lang.group === 'indian');
  const globalOptions = languages.filter((lang) => lang.group === 'global');

  const selectedLang = getLanguageByCode(value);
  const detectedLang = value === 'auto' && detectedCode ? getLanguageByCode(detectedCode) : null;

  return (
    <div className="language-selector">
      <label htmlFor={id} className="language-selector-label">
        <span>{label}</span>
        {detectedLang && (
          <span className="detected-inline-tag">Detected: {detectedLang.name}</span>
        )}
      </label>

      <div className="select-wrapper">
        <span className="lang-code-pill" aria-hidden="true">
          {selectedLang?.badge || value.toUpperCase().slice(0, 2)}
        </span>

        <select
          id={id}
          className="language-select"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          aria-label={label}
        >
          {autoOption && (
            <option value={autoOption.code}>
              {autoOption.name} (Auto)
            </option>
          )}

          {popularOptions.length > 0 && (
            <optgroup label="Default">
              {popularOptions.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name} — {lang.nativeName}
                </option>
              ))}
            </optgroup>
          )}

          {indianOptions.length > 0 && (
            <optgroup label="Indian Languages">
              {indianOptions.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name} — {lang.nativeName}
                </option>
              ))}
            </optgroup>
          )}

          {globalOptions.length > 0 && (
            <optgroup label="Global Languages">
              {globalOptions.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name} — {lang.nativeName}
                </option>
              ))}
            </optgroup>
          )}
        </select>

        <ChevronDown className="select-chevron" size={17} aria-hidden="true" />
      </div>
    </div>
  );
}
