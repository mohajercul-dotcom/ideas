import {
  DEFAULT_LANG,
  isValidLang,
  SUPPORTED_LANGS,
  type SupportedLanguage,
} from './languages';
import { ar } from './locales/ar';
import { de } from './locales/de';
import { en } from './locales/en';
import { es } from './locales/es';
import { fr } from './locales/fr';
import { fa } from './locales/fa';
import { id } from './locales/id';
import { ms } from './locales/ms';
import { ru } from './locales/ru';
import { tr } from './locales/tr';
import { tg } from './locales/tg';
import { ur } from './locales/ur';

export interface UISchema {
  siteName: string;
  siteTagline: string;
  backToMainSite: string;
  navHome: string;
  navIdeas: string;
  submitIdeaBtn: string;
  categoryEducational: string;
  categoryFamilyYouth: string;
  categoryMediaContent: string;
  categoryReligiousCultural: string;
  categorySocial: string;
  categoryCommunity: string;
  toggleThemeLabel: string;
  selectLangLabel: string;
  heroBadge: string;
  heroTitleStart: string;
  heroTitleHighlight: string;
  heroTitleEnd: string;
  heroSubtitle: string;
  searchPlaceholder: string;
  searchBtn: string;
  categoryCardsTitle: string;
  categoriesTitle: string;
  allCategories: string;
  filterGroupLabel: string;
  filterAll: string;
  filterPopular: string;
  filterNew: string;
  filterSaved: string;
  noIdeasFound: string;
  readMore: string;
  scrollFiltersToStart: string;
  scrollFiltersToEnd: string;
  viewsLabel: string;
  totalSiteViewsLabel: string;
  downloadPdfBtn: string;
  downloadPdfNote: string;
  backToCategory: string;
  changeFontSize: string;
  printPage: string;
  saveAsPdf: string;
  saveAsPdfNote: string;
  submitModalTitle: string;
  submitModalDesc: string;
  ideaTitleLabel: string;
  ideaCategoryLabel: string;
  ideaAuthorLabel: string;
  ideaSummaryLabel: string;
  sendIdeaBtn: string;
  closeLabel: string;
  emailSubjectPrefix: string;
  emailLanguageLabel: string;
  emailCategoryLabel: string;
  emailAuthorLabel: string;
  emailAnonymousLabel: string;
  emailSummaryLabel: string;
}

const dictionaries = {
  fa,
  ar,
  ur,
  en,
  fr,
  tr,
  es,
  de,
  id,
  ms,
  ru,
  tg,
} satisfies Record<SupportedLanguage, UISchema>;

const requiredKeys = Object.keys(fa) as (keyof UISchema)[];

for (const lang of SUPPORTED_LANGS) {
  const missingKeys = requiredKeys.filter((key) => {
    const value = dictionaries[lang][key];
    return typeof value !== 'string' || (key !== 'heroTitleEnd' && !value.trim());
  });

  if (missingKeys.length) {
    throw new Error(`Missing UI translations for "${lang}": ${missingKeys.join(', ')}.`);
  }
}

export function getUI(lang?: string): UISchema {
  return dictionaries[lang && isValidLang(lang) ? lang : DEFAULT_LANG];
}
