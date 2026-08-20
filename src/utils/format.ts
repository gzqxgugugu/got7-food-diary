import { FoodRecord } from '../types';

export function todayISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatDate(iso: string): string {
  if (!iso) return '';
  // iso 可能含时间，取前 10 位
  return iso.slice(0, 10);
}

export function formatDateTime(ts: number): string {
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

// 把图片 URI 数组序列化为字符串存储
export function encodeImages(images: string[]): string {
  return JSON.stringify(images || []);
}

export function decodeImages(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function encodeCategories(categories: string[]): string {
  return JSON.stringify(categories || []);
}

export function decodeCategories(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function clampStars(n: number): number {
  return Math.max(1, Math.min(5, Math.round(n)));
}

// 计算某分类在记录中的出现次数（用于占比/排行）
export function categoryCounts(records: FoodRecord[]): Record<string, number> {
  const map: Record<string, number> = {};
  records.forEach((r) => {
    (r.categories || []).forEach((c) => {
      map[c] = (map[c] || 0) + 1;
    });
  });
  return map;
}
