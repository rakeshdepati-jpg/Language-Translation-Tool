export const AUTO_DETECT = {
  code: 'auto',
  name: 'Detect Language',
  nativeName: 'Auto Detect',
  badge: 'AI',
  speechCode: '',
  group: 'detect',
};

export const LANGUAGES = [
  // Featured Indian & Global Languages
  { code: 'en', name: 'English', nativeName: 'English', badge: 'EN', speechCode: 'en-US', group: 'popular' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', badge: 'TE', speechCode: 'te-IN', group: 'indian' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', badge: 'HI', speechCode: 'hi-IN', group: 'indian' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', badge: 'TA', speechCode: 'ta-IN', group: 'indian' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', badge: 'KN', speechCode: 'kn-IN', group: 'indian' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', badge: 'ML', speechCode: 'ml-IN', group: 'indian' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', badge: 'BN', speechCode: 'bn-IN', group: 'indian' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', badge: 'MR', speechCode: 'mr-IN', group: 'indian' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', badge: 'GU', speechCode: 'gu-IN', group: 'indian' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', badge: 'PA', speechCode: 'pa-IN', group: 'indian' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', badge: 'UR', speechCode: 'ur-PK', group: 'indian' },

  // Global Languages
  { code: 'es', name: 'Spanish', nativeName: 'Español', badge: 'ES', speechCode: 'es-ES', group: 'global' },
  { code: 'fr', name: 'French', nativeName: 'Français', badge: 'FR', speechCode: 'fr-FR', group: 'global' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', badge: 'DE', speechCode: 'de-DE', group: 'global' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', badge: 'IT', speechCode: 'it-IT', group: 'global' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', badge: 'PT', speechCode: 'pt-BR', group: 'global' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', badge: 'RU', speechCode: 'ru-RU', group: 'global' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', badge: 'JA', speechCode: 'ja-JP', group: 'global' },
  { code: 'ko', name: 'Korean', nativeName: '한국어', badge: 'KO', speechCode: 'ko-KR', group: 'global' },
  { code: 'zh-CN', name: 'Chinese (Simplified)', nativeName: '简体中文', badge: 'ZH', speechCode: 'zh-CN', group: 'global' },
  { code: 'zh-TW', name: 'Chinese (Traditional)', nativeName: '繁體中文', badge: 'TW', speechCode: 'zh-TW', group: 'global' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', badge: 'AR', speechCode: 'ar-SA', group: 'global' },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands', badge: 'NL', speechCode: 'nl-NL', group: 'global' },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', badge: 'TR', speechCode: 'tr-TR', group: 'global' },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', badge: 'VI', speechCode: 'vi-VN', group: 'global' },
  { code: 'th', name: 'Thai', nativeName: 'ไทย', badge: 'TH', speechCode: 'th-TH', group: 'global' },
  { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia', badge: 'ID', speechCode: 'id-ID', group: 'global' },
  { code: 'pl', name: 'Polish', nativeName: 'Polski', badge: 'PL', speechCode: 'pl-PL', group: 'global' },
  { code: 'el', name: 'Greek', nativeName: 'Ελληνικά', badge: 'EL', speechCode: 'el-GR', group: 'global' },
  { code: 'he', name: 'Hebrew', nativeName: 'עברית', badge: 'HE', speechCode: 'he-IL', group: 'global' },
  { code: 'sv', name: 'Swedish', nativeName: 'Svenska', badge: 'SV', speechCode: 'sv-SE', group: 'global' },
  { code: 'uk', name: 'Ukrainian', nativeName: 'Українська', badge: 'UK', speechCode: 'uk-UA', group: 'global' },
];

export const SOURCE_LANGUAGES = [AUTO_DETECT, ...LANGUAGES];

export const TARGET_LANGUAGES = LANGUAGES;

export const RTL_LANGUAGES = new Set(['ar', 'he', 'ur']);

export const MAX_CHARACTERS = 5000;

export const SAMPLE_PHRASES = [
  {
    label: 'Greeting',
    text: 'Hello, how are you doing today? It is great to meet you.',
    sourceLang: 'en',
  },
  {
    label: 'Welcome',
    text: 'Welcome to our language translation tool. Type any sentence to translate it instantly.',
    sourceLang: 'en',
  },
  {
    label: 'Travel',
    text: 'Excuse me, could you please tell me the way to the nearest railway station?',
    sourceLang: 'en',
  },
  {
    label: 'Thank You',
    text: 'Thank you very much for your help and kindness. I really appreciate it.',
    sourceLang: 'en',
  },
];

export function getLanguageByCode(code) {
  if (!code) return null;
  if (code === 'auto') return AUTO_DETECT;
  const normalized = code.toLowerCase();
  return (
    LANGUAGES.find((lang) => lang.code.toLowerCase() === normalized) ||
    LANGUAGES.find((lang) => lang.code.toLowerCase().split('-')[0] === normalized.split('-')[0]) ||
    null
  );
}

export function isRtlLanguage(code) {
  if (!code) return false;
  return RTL_LANGUAGES.has(code.toLowerCase().split('-')[0]);
}
