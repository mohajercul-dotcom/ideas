import fs from 'node:fs';
import path from 'node:path';

export type IconGroup = 'ui' | 'categories';

const PUBLIC_ICONS_ROOT = path.resolve(process.cwd(), 'public', 'icons');

interface CachedSvg {
  content: string | null;
  mtimeMs: number;
  ctimeMs: number;
  size: number;
}

const svgCache = new Map<string, CachedSvg>();

function sanitizeName(name: string): string {
  return name.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function getLocalSvg(group: IconGroup, name: string): string | null {
  const safeName = sanitizeName(name);
  if (!safeName) return null;

  const cacheKey = `${group}/${safeName}`;
  const filePath = path.join(PUBLIC_ICONS_ROOT, group, `${safeName}.svg`);
  if (!fs.existsSync(filePath)) {
    svgCache.delete(cacheKey);
    return null;
  }

  const fileStats = fs.statSync(filePath);
  const cached = svgCache.get(cacheKey);
  if (
    cached &&
    cached.mtimeMs === fileStats.mtimeMs &&
    cached.ctimeMs === fileStats.ctimeMs &&
    cached.size === fileStats.size
  ) {
    return cached.content;
  }

  let rawSvg = fs.readFileSync(filePath, 'utf-8').trim();
  // حذف تگ‌های اسکریپت احتمالی برای اطمینان بیشتر
  rawSvg = rawSvg.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '');
  // آیکون‌ها باید رنگ والد را بگیرند تا با تم روشن و تاریک هماهنگ باشند.
  rawSvg = rawSvg.replace(/<path(?![^>]*\bfill\s*=)[^>]*>/gi, (tag) =>
    tag.replace('<path', '<path fill="currentColor"')
  );

  const content = rawSvg || null;
  svgCache.set(cacheKey, {
    content,
    mtimeMs: fileStats.mtimeMs,
    ctimeMs: fileStats.ctimeMs,
    size: fileStats.size,
  });
  return content;
}
