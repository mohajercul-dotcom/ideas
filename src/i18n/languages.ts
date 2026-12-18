export type TextDirection = 'rtl' | 'ltr';

export interface LanguageConfig {
  code: string;
  name: string;
  nativeName: string;
  dir: TextDirection;
}

export const DEFAULT_LANG = 'fa';

export const LANGUAGES = {
  fa: { code: 'fa', name: 'Persian', nativeName: 'فارسی', dir: 'rtl' },
  ar: { code: 'ar', name: 'Arabic', nativeName: 'العربية', dir: 'rtl' },
  ur: { code: 'ur', name: 'Urdu', nativeName: 'اردو', dir: 'rtl' },
  en: { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr' },
  fr: { code: 'fr', name: 'French', nativeName: 'Français', dir: 'ltr' },
  tr: { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', dir: 'ltr' },
  es: { code: 'es', name: 'Spanish', nativeName: 'Español', dir: 'ltr' },
  de: { code: 'de', name: 'German', nativeName: 'Deutsch', dir: 'ltr' },
  id: { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia', dir: 'ltr' },
  ms: { code: 'ms', name: 'Malay', nativeName: 'Bahasa Melayu', dir: 'ltr' },
  ru: { code: 'ru', name: 'Russian', nativeName: 'Русский', dir: 'ltr' },
  tg: { code: 'tg', name: 'Tajik', nativeName: 'Тоҷикӣ', dir: 'ltr' },
} as const satisfies Record<string, LanguageConfig>;

export type SupportedLanguage = keyof typeof LANGUAGES;

export const SUPPORTED_LANGS = Object.keys(LANGUAGES) as SupportedLanguage[];

export function isValidLang(lang: string): lang is SupportedLanguage {
  return Object.prototype.hasOwnProperty.call(LANGUAGES, lang);
}

export function getLangConfig(lang?: string): LanguageConfig {
  if (lang && isValidLang(lang)) {
    return LANGUAGES[lang];
  }
  return LANGUAGES[DEFAULT_LANG];
}
