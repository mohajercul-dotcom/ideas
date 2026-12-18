import { supabase } from './supabase';

const ONE_HOUR_MS = 60 * 60 * 1000;

function isViewLocked(storageKey: string): boolean {
  try {
    const expiresAt = Number(localStorage.getItem(storageKey));
    if (!expiresAt || Date.now() >= expiresAt) {
      localStorage.removeItem(storageKey);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function lockViewForOneHour(storageKey: string): void {
  try {
    localStorage.setItem(storageKey, String(Date.now() + ONE_HOUR_MS));
  } catch {
    // در حالت Private Browsing ممکن است localStorage در دسترس نباشد.
  }
}

function unlockView(storageKey: string): void {
  try {
    localStorage.removeItem(storageKey);
  } catch {
    // در حالت Private Browsing ممکن است localStorage در دسترس نباشد.
  }
}

function getCachedViewCount(storageKey: string): number | null {
  try {
    const value = Number(localStorage.getItem(storageKey));
    return Number.isFinite(value) && value >= 0 ? value : null;
  } catch {
    return null;
  }
}

function cacheViewCount(storageKey: string, count: number): void {
  try {
    localStorage.setItem(storageKey, String(count));
  } catch {
    // در حالت Private Browsing ممکن است localStorage در دسترس نباشد.
  }
}

function formatNumber(num: number): string {
  const lang = document.documentElement.getAttribute('lang') || 'fa';
  try {
    return new Intl.NumberFormat(lang).format(num);
  } catch {
    return String(num);
  }
}

/**
 * ثبت یا دریافت آمار بازدید صفحه فعلی و بازدید کل سایت
 */
export async function trackAndLoadPageViews(): Promise<void> {
  if (!supabase) return;

  const mainEl = document.querySelector<HTMLElement>('main[data-page-key]');
  const pageKey = mainEl?.dataset.pageKey;
  const contentType = mainEl?.dataset.contentType || 'page';
  const slug = mainEl?.dataset.slug || null;
  const lang = mainEl?.dataset.lang || document.documentElement.getAttribute('lang') || 'fa';
  const category = mainEl?.dataset.category || null;

  const pageCountEl = document.getElementById('page-view-count');
  const totalSiteEl = document.getElementById('total-site-views');

  if (pageKey) {
    const lockKey = `royesh_view_${pageKey}`;
    const countCacheKey = `royesh_count_${pageKey}`;
    let locked = isViewLocked(lockKey);
    const cachedCount = getCachedViewCount(countCacheKey);

    // قفل‌های نسخه‌های قبلی کش شمارنده نداشتند؛ نباید باعث ماندن روی صفر شوند.
    // همچنین یک بازدید موفق هیچ‌وقت نمی‌تواند مقدار ۰ برگرداند.
    if (locked && (cachedCount === null || cachedCount === 0)) {
      unlockView(lockKey);
      locked = false;
    }

    // در رفرش‌های داخل یک ساعت، مقدار آخر موفق را بلافاصله نشان بده.
    if (locked && cachedCount !== null && pageCountEl) {
      pageCountEl.textContent = formatNumber(cachedCount);
    }

    if (!locked) {
      const { data, error } = await supabase.rpc('increment_view', {
        p_page_key: pageKey,
        p_content_type: contentType,
        p_slug: slug,
        p_lang: lang,
        p_category: category,
      });

      const result = Array.isArray(data) ? data[0] : data;
      if (!error && result) {
        lockViewForOneHour(lockKey);
        const pageViews = Number(result.page_views ?? 0);
        cacheViewCount(countCacheKey, pageViews);
        if (pageCountEl) pageCountEl.textContent = formatNumber(pageViews);
        if (totalSiteEl) totalSiteEl.textContent = formatNumber(Number(result.total_site_views ?? 0));
        return;
      }
    }
  }

  // اگر ثبت بازدید ناموفق بود، فقط مقدار فعلی را بخوان و نمایش بده.
  if (pageKey && pageCountEl) {
    const { data: row } = await supabase
      .from('page_views')
      .select('view_count')
      .eq('page_key', pageKey)
      .maybeSingle();
    if (row) {
      const pageViews = Number(row.view_count ?? 0);
      cacheViewCount(`royesh_count_${pageKey}`, pageViews);
      pageCountEl.textContent = formatNumber(pageViews);
    }
  }

  if (totalSiteEl) {
    const { data: allRows } = await supabase
      .from('page_views')
      .select('view_count')
      .eq('content_type', 'idea');
    if (allRows) {
      const sum = allRows.reduce((acc, r) => acc + Number(r.view_count ?? 0), 0);
      totalSiteEl.textContent = formatNumber(sum);
    }
  }
}

/**
 * بارگذاری آمار بازدید ایده‌ها در صفحات فهرست
 */
export async function hydrateIdeaCardViews(): Promise<void> {
  if (!supabase) return;

  const lang = document.documentElement.getAttribute('lang') || 'fa';
  const cardEls = Array.from(document.querySelectorAll<HTMLElement>('[data-idea-slug]'));
  const slugs = Array.from(new Set(cardEls.map((el) => el.dataset.ideaSlug).filter(Boolean))) as string[];

  if (slugs.length === 0) return;

  // دریافت آمار بازدید مقاله‌ها در همین زبان
  const pageKeys = slugs.map((s) => `idea:${lang}:${s}`);
  const { data: viewRows } = await supabase
    .from('page_views')
    .select('slug, view_count')
    .in('page_key', pageKeys);

  if (viewRows) {
    const viewMap = new Map(viewRows.map((r) => [r.slug, Number(r.view_count ?? 0)]));
    document.querySelectorAll<HTMLElement>('[data-view-counter]').forEach((el) => {
      const s = el.dataset.viewCounter;
      if (s && viewMap.has(s)) el.textContent = formatNumber(viewMap.get(s)!);
    });
  }
}

export function initPageViewTracking(): void {
  void trackAndLoadPageViews();
  void hydrateIdeaCardViews();
}
