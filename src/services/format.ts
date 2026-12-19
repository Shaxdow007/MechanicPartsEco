import { site } from '@/config/site';

export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/** Unique URL segment for a version: "1-5-dci-i100" */
export function versionSlug(v: { name: string; id: number }): string {
  return `${slugify(v.name)}-i${v.id}`;
}

/** Unique URL segment for a model: "clio-iv-i10" */
export function modelSlug(m: { name: string; id: number }): string {
  return `${slugify(m.name)}-i${m.id}`;
}

export function idFromSlug(slug: string): number | null {
  const match = /-i(\d+)$/.exec(slug);
  return match ? Number(match[1]) : null;
}

export function formatPrice(value: number): string {
  const formatted = new Intl.NumberFormat('fr-MA', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
  return `${formatted} ${site.CURRENCY}`;
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('fr-MA', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

export function discountPercent(price: number, oldPrice: number | null): number {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

export function versionLabel(v: {
  name: string;
  kw: number;
  hp: number;
  year_from: number;
  year_to: number;
}): string {
  const power = v.kw > 0 || v.hp > 0 ? ` (${v.kw} kW / ${v.hp} CH)` : '';
  return `${v.name}${power}`;
}

export function modelLabel(m: { name: string; year_from: number; year_to: number }): string {
  const years = m.year_from > 0 ? `${m.year_from} - ${m.year_to}` : `? - ${m.year_to}`;
  return `${m.name} (${years})`;
}
