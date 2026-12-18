-- ==========================================
-- جدول آمار بازدید صفحات
-- ==========================================
CREATE TABLE IF NOT EXISTS public.page_views (
  page_key TEXT PRIMARY KEY,
  content_type TEXT NOT NULL DEFAULT 'page', -- 'idea' | 'page'
  slug TEXT,
  lang TEXT NOT NULL,
  view_count BIGINT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- فعال‌سازی RLS (امنیت سطری)
ALTER TABLE public.page_views ENABLE ROW LEVEL SECURITY;

-- اجازه خواندن عمومی آمار بازدید (بدون اجازه INSERT/UPDATE مستقیم)
DROP POLICY IF EXISTS "Allow public read page_views" ON public.page_views;
CREATE POLICY "Allow public read page_views"
  ON public.page_views FOR SELECT
  TO anon, authenticated
  USING (true);

-- ==========================================
-- تابع امن افزایش شمارنده بازدید صفحه (RPC)
-- ==========================================
CREATE OR REPLACE FUNCTION public.increment_view(
  p_page_key TEXT,
  p_content_type TEXT DEFAULT 'page',
  p_slug TEXT DEFAULT NULL,
  p_lang TEXT DEFAULT 'fa'
)
RETURNS TABLE(page_views BIGINT, total_site_views BIGINT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_page_count BIGINT;
  v_total_count BIGINT;
BEGIN
  IF length(trim(p_page_key)) = 0 THEN
    RETURN QUERY SELECT 0::BIGINT, 0::BIGINT;
    RETURN;
  END IF;

  INSERT INTO public.page_views (page_key, content_type, slug, lang, view_count, updated_at)
  VALUES (trim(p_page_key), COALESCE(NULLIF(trim(p_content_type), ''), 'page'), p_slug, COALESCE(NULLIF(trim(p_lang), ''), 'fa'), 1, NOW())
  ON CONFLICT (page_key)
  DO UPDATE SET
    view_count = public.page_views.view_count + 1,
    updated_at = NOW()
  RETURNING view_count INTO v_page_count;

  SELECT COALESCE(SUM(view_count), 0)::BIGINT INTO v_total_count
  FROM public.page_views;

  RETURN QUERY SELECT v_page_count, v_total_count;
END;
$$;

GRANT EXECUTE ON FUNCTION public.increment_view(TEXT, TEXT, TEXT, TEXT) TO anon, authenticated;

-- ==========================================
-- گزارش کل بازدیدها در پنل Supabase
-- ==========================================
DROP VIEW IF EXISTS public.admin_global_totals;
CREATE VIEW public.admin_global_totals AS
SELECT
  (SELECT COALESCE(SUM(view_count), 0)::BIGINT FROM public.page_views) AS grand_total_site_views;