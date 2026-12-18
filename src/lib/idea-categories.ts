export interface IdeaCategorySource {
  data: {
    category: string;
    categoryIcon?: string;
    lang: string;
  };
}

export interface CategoryDefinitionSource {
  id: string;
  data: {
    lang: string;
    title: string;
    description: string;
    icon?: string;
    order: number;
  };
}

export interface IdeaCategory {
  title: string;
  icon: string;
  order: number;
  slug?: string;
}

export function getIdeaCategorySlug(
  title: string,
  lang: string,
  definitions: readonly CategoryDefinitionSource[]
): string {
  const definition = definitions.find(
    (entry) => entry.data.lang === lang && entry.data.title.trim() === title.trim()
  );

  if (!definition) {
    throw new Error(`Missing category definition for "${title}" in locale "${lang}".`);
  }

  const slug = definition.id.replace(/\.md$/, '').split('/').pop();
  if (!slug) {
    throw new Error(`Category definition "${definition.id}" has no route slug.`);
  }

  return slug;
}

export function getIdeaCategories(
  ideas: readonly IdeaCategorySource[],
  lang: string,
  definitions: readonly CategoryDefinitionSource[] = []
): IdeaCategory[] {
  const categories = new Map<string, IdeaCategory>();

  for (const definition of definitions) {
    if (definition.data.lang !== lang) continue;

    const title = definition.data.title.trim();
    if (!title) continue;

    const slug = definition.id.replace(/\.md$/, '').split('/').pop();
    categories.set(title, {
      title,
      icon: definition.data.icon?.trim() || 'all',
      order: definition.data.order,
      slug,
    });
  }

  for (const idea of ideas) {
    if (idea.data.lang !== lang) continue;

    const title = idea.data.category.trim();
    if (!title) continue;

    const icon = idea.data.categoryIcon?.trim();
    const existingCategory = categories.get(title);
    if (!existingCategory) {
      categories.set(title, {
        title,
        icon: icon || 'all',
        order: Number.MAX_SAFE_INTEGER,
      });
    } else if (existingCategory.icon === 'all' && icon) {
      categories.set(title, { ...existingCategory, icon });
    }
  }

  return Array.from(categories.values()).sort(
    (a, b) => a.order - b.order || a.title.localeCompare(b.title, lang)
  );
}
