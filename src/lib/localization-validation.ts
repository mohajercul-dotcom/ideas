import { DEFAULT_LANG, SUPPORTED_LANGS } from '../i18n/languages';

interface LocalizedCategoryEntry {
  id: string;
  data: {
    lang: string;
  };
}

interface LocalizedIdeaEntry {
  id: string;
  data: {
    lang: string;
    ideaSlug: string;
  };
}

function getEntrySlug(id: string): string {
  return id.replace(/\.md$/, '').split('/').pop() ?? id;
}

function assertSameEntries(
  kind: string,
  lang: string,
  expected: Set<string>,
  actual: Set<string>
): void {
  const missing = Array.from(expected).filter((entry) => !actual.has(entry));
  const extra = Array.from(actual).filter((entry) => !expected.has(entry));

  if (missing.length || extra.length) {
    const details = [
      missing.length ? `missing: ${missing.join(', ')}` : '',
      extra.length ? `unexpected: ${extra.join(', ')}` : '',
    ]
      .filter(Boolean)
      .join('; ');
    throw new Error(`Incomplete ${kind} localization for "${lang}" (${details}).`);
  }
}

export function assertLocaleContentCoverage(
  categories: readonly LocalizedCategoryEntry[],
  ideas: readonly LocalizedIdeaEntry[]
): void {
  const defaultCategorySlugs = new Set(
    categories
      .filter((entry) => entry.data.lang === DEFAULT_LANG)
      .map((entry) => getEntrySlug(entry.id))
  );
  const defaultIdeaSlugs = new Set(
    ideas
      .filter((entry) => entry.data.lang === DEFAULT_LANG)
      .map((entry) => entry.data.ideaSlug)
  );

  if (!defaultCategorySlugs.size || !defaultIdeaSlugs.size) {
    throw new Error(`Default locale "${DEFAULT_LANG}" must define categories and ideas.`);
  }

  for (const lang of SUPPORTED_LANGS) {
    const localeCategories = categories.filter((entry) => entry.data.lang === lang);
    const localeIdeas = ideas.filter((entry) => entry.data.lang === lang);
    const categorySlugs = new Set(localeCategories.map((entry) => getEntrySlug(entry.id)));
    const ideaSlugs = new Set(localeIdeas.map((entry) => entry.data.ideaSlug));

    if (categorySlugs.size !== localeCategories.length) {
      throw new Error(`Duplicate category slug found in locale "${lang}".`);
    }

    if (ideaSlugs.size !== localeIdeas.length) {
      throw new Error(`Duplicate ideaSlug found in locale "${lang}".`);
    }

    assertSameEntries('category', lang, defaultCategorySlugs, categorySlugs);
    assertSameEntries('idea', lang, defaultIdeaSlugs, ideaSlugs);
  }
}
