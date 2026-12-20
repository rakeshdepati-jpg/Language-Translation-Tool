const GOOGLE_CHROME_ENDPOINT = 'https://clients5.google.com/translate_a/t';
const GOOGLE_GTX_ENDPOINT = 'https://translate.googleapis.com/translate_a/single';
const MYMEMORY_ENDPOINT = 'https://api.mymemory.translated.net/get';
const REQUEST_TIMEOUT_MS = 15000;
const MYMEMORY_MAX_BYTES = 450;

export const PROVIDERS = [
  { id: 'auto', name: 'Smart Auto', description: 'Google Translate with MyMemory fallback' },
  { id: 'google', name: 'Google Translate', description: 'Fast public endpoint with auto-detect' },
  { id: 'mymemory', name: 'MyMemory API', description: 'Free open translation memory REST API' },
];

/**
 * Helper to fetch with a timeout while respecting an external AbortSignal.
 */
async function fetchWithTimeout(url, options = {}, externalSignal) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(new Error('TIMEOUT')), REQUEST_TIMEOUT_MS);

  const handleExternalAbort = () => {
    controller.abort(externalSignal?.reason || new Error('ABORTED'));
  };

  if (externalSignal) {
    if (externalSignal.aborted) {
      clearTimeout(timeoutId);
      throw new DOMException('Translation cancelled.', 'AbortError');
    }
    externalSignal.addEventListener('abort', handleExternalAbort, { once: true });
  }

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } catch (error) {
    if (controller.signal.aborted) {
      const reason = controller.signal.reason;
      if (reason instanceof Error && reason.message === 'TIMEOUT') {
        throw new Error('The translation request timed out. Please check your connection and try again.');
      }
      throw new DOMException('Translation cancelled.', 'AbortError');
    }
    if (!navigator.onLine) {
      throw new Error('You appear to be offline. Please reconnect to the internet and try again.');
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', handleExternalAbort);
    }
  }
}

/**
 * Split long text into chunks under the given UTF-8 byte limit, preferring sentence/word boundaries.
 */
function chunkTextByBytes(text, maxBytes = MYMEMORY_MAX_BYTES) {
  const encoder = new TextEncoder();
  if (encoder.encode(text).length <= maxBytes) {
    return [text];
  }

  const paragraphs = text.split(/(\n+)/);
  const chunks = [];
  let current = '';

  const pushChunk = (value) => {
    if (value) chunks.push(value);
  };

  for (const part of paragraphs) {
    if (encoder.encode(current + part).length <= maxBytes) {
      current += part;
      continue;
    }

    if (current) {
      pushChunk(current);
      current = '';
    }

    if (encoder.encode(part).length <= maxBytes) {
      current = part;
      continue;
    }

    // Split by sentence boundaries, then words if still too large
    const sentences = part.match(/[^.!?।]+[.!?।]*\s*/g) || [part];
    for (const sentence of sentences) {
      if (encoder.encode(current + sentence).length <= maxBytes) {
        current += sentence;
        continue;
      }
      if (current) {
        pushChunk(current);
        current = '';
      }
      if (encoder.encode(sentence).length <= maxBytes) {
        current = sentence;
      } else {
        const words = sentence.split(/(\s+)/);
        for (const word of words) {
          if (encoder.encode(current + word).length <= maxBytes) {
            current += word;
          } else {
            if (current) pushChunk(current);
            // If a single word exceeds maxBytes, slice safely by characters
            if (encoder.encode(word).length > maxBytes) {
              let sub = '';
              for (const char of word) {
                if (encoder.encode(sub + char).length > maxBytes) {
                  pushChunk(sub);
                  sub = char;
                } else {
                  sub += char;
                }
              }
              current = sub;
            } else {
              current = word;
            }
          }
        }
      }
    }
  }

  if (current) pushChunk(current);
  return chunks;
}

/**
 * Translate using Google Translate's public endpoints (no API key required).
 * Uses clients5 dict-chrome-ex endpoint (CORS-friendly) with gtx fallback.
 */
async function translateWithGoogle(text, sourceLang, targetLang, signal) {
  const sl = sourceLang || 'auto';

  // Primary Google endpoint (returns ["text"] or [["text", "detectedLang"]])
  try {
    const params = new URLSearchParams({
      client: 'dict-chrome-ex',
      sl,
      tl: targetLang,
      q: text,
    });

    const url = `${GOOGLE_CHROME_ENDPOINT}?${params.toString()}`;
    const response = await fetchWithTimeout(url, { method: 'GET' }, signal);

    if (response.status === 429) {
      throw new Error('Google Translate rate limit reached.');
    }
    if (!response.ok) {
      throw new Error(`Google Translate returned an error (HTTP ${response.status}).`);
    }

    const data = await response.json();
    let translatedText = '';
    let detectedLanguage = sourceLang !== 'auto' ? sourceLang : null;

    if (Array.isArray(data)) {
      const parts = [];
      for (const item of data) {
        if (typeof item === 'string') {
          parts.push(item);
        } else if (Array.isArray(item) && typeof item[0] === 'string') {
          parts.push(item[0]);
          if (!detectedLanguage && typeof item[1] === 'string' && item[1].trim()) {
            detectedLanguage = item[1].trim();
          }
        }
      }
      translatedText = parts.join('');
    } else if (typeof data === 'string') {
      translatedText = data;
    }

    if (!translatedText) {
      throw new Error('Google Translate returned an empty translation.');
    }

    return {
      translatedText,
      detectedLanguage,
      providerUsed: 'Google Translate',
      providerId: 'google',
    };
  } catch (primaryGoogleError) {
    if (primaryGoogleError.name === 'AbortError') {
      throw primaryGoogleError;
    }

    // Secondary Google gtx endpoint fallback
    const params = new URLSearchParams({
      client: 'gtx',
      sl,
      tl: targetLang,
      dt: 't',
      q: text,
    });

    const url = `${GOOGLE_GTX_ENDPOINT}?${params.toString()}`;
    const response = await fetchWithTimeout(url, { method: 'GET' }, signal);

    if (response.status === 429) {
      throw new Error('Google Translate rate limit reached. Please try again in a moment.');
    }
    if (!response.ok) {
      throw new Error(`Google Translate returned an error (HTTP ${response.status}).`);
    }

    const data = await response.json();
    if (!Array.isArray(data) || !Array.isArray(data[0])) {
      throw new Error('Received an unexpected response format from Google Translate.');
    }

    const translatedText = data[0]
      .map((segment) => (Array.isArray(segment) && typeof segment[0] === 'string' ? segment[0] : ''))
      .join('');

    if (!translatedText) {
      throw new Error('Google Translate returned an empty translation.');
    }

    const detectedLanguage =
      typeof data[2] === 'string' && data[2].trim() ? data[2].trim() : sourceLang !== 'auto' ? sourceLang : null;

    return {
      translatedText,
      detectedLanguage,
      providerUsed: 'Google Translate',
      providerId: 'google',
    };
  }
}

/**
 * Translate using the MyMemory public REST API (no API key required).
 */
async function translateWithMyMemory(text, sourceLang, targetLang, signal) {
  const sl = sourceLang === 'auto' ? 'autodetect' : sourceLang;
  const chunks = chunkTextByBytes(text, MYMEMORY_MAX_BYTES);
  const translatedChunks = [];
  let detectedLanguage = sourceLang !== 'auto' ? sourceLang : null;

  for (const chunk of chunks) {
    if (!chunk.trim()) {
      translatedChunks.push(chunk);
      continue;
    }

    const params = new URLSearchParams({
      q: chunk,
      langpair: `${sl}|${targetLang}`,
    });

    const url = `${MYMEMORY_ENDPOINT}?${params.toString()}`;
    const response = await fetchWithTimeout(url, { method: 'GET' }, signal);

    if (response.status === 429) {
      throw new Error('MyMemory daily limit reached. Try switching to Google Translate or Smart Auto.');
    }
    if (!response.ok) {
      throw new Error(`MyMemory API returned an error (HTTP ${response.status}).`);
    }

    const data = await response.json();
    const status = Number(data?.responseStatus);
    const translated = data?.responseData?.translatedText;

    const upperTranslated = typeof translated === 'string' ? translated.toUpperCase() : '';
    if (
      status === 429 ||
      upperTranslated.includes('MYMEMORY WARNING') ||
      upperTranslated.includes('QUERY LENGTH LIMIT')
    ) {
      throw new Error('MyMemory returned a quota or invalid cached entry. Please switch to Smart Auto or Google Translate.');
    }

    if (status && status !== 200) {
      throw new Error(data?.responseDetails || `MyMemory translation failed (status ${status}).`);
    }

    if (typeof translated !== 'string' || !translated.trim()) {
      throw new Error('MyMemory returned an empty translation.');
    }

    if (!detectedLanguage && typeof data?.responseData?.detectedLanguage === 'string') {
      detectedLanguage = data.responseData.detectedLanguage;
    }

    translatedChunks.push(translated);
  }

  return {
    translatedText: translatedChunks.join(''),
    detectedLanguage,
    providerUsed: 'MyMemory API',
    providerId: 'mymemory',
  };
}

/**
 * Main translation function used by the UI.
 * Supports automatic fallback in 'auto' mode so users get reliable live translations.
 */
export async function translateText({
  text,
  sourceLang = 'auto',
  targetLang,
  provider = 'auto',
  signal,
}) {
  const cleanedText = text?.trim();
  if (!cleanedText) {
    throw new Error('Please enter some text to translate.');
  }

  if (!targetLang) {
    throw new Error('Please select a target language.');
  }

  if (sourceLang !== 'auto' && sourceLang === targetLang) {
    return {
      translatedText: text,
      detectedLanguage: sourceLang,
      providerUsed: 'No conversion needed',
      providerId: 'same-lang',
      usedFallback: false,
      sameLanguage: true,
    };
  }

  if (provider === 'google') {
    const result = await translateWithGoogle(text, sourceLang, targetLang, signal);
    return { ...result, usedFallback: false };
  }

  if (provider === 'mymemory') {
    const result = await translateWithMyMemory(text, sourceLang, targetLang, signal);
    return { ...result, usedFallback: false };
  }

  // Smart Auto: Google Translate primary, MyMemory fallback
  try {
    const result = await translateWithGoogle(text, sourceLang, targetLang, signal);
    return { ...result, usedFallback: false };
  } catch (primaryError) {
    if (primaryError.name === 'AbortError') {
      throw primaryError;
    }
    try {
      const fallbackResult = await translateWithMyMemory(text, sourceLang, targetLang, signal);
      return { ...fallbackResult, usedFallback: true };
    } catch (fallbackError) {
      if (fallbackError.name === 'AbortError') {
        throw fallbackError;
      }
      throw new Error(
        `Translation failed on both providers. Primary: ${primaryError.message} Fallback: ${fallbackError.message}`
      );
    }
  }
}
