import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search, X, Loader2 } from 'lucide-react';
import { useProducts, usePartBrands } from '@/hooks/useCatalog';
import { formatPrice } from '@/services/format';
import { cn } from '@/lib/cn';
import { BrandLogo } from '@/components/ui/BrandLogo';

export function SearchBar({ autoFocus = false, onNavigate }: { autoFocus?: boolean; onNavigate?: () => void }) {
  const { t } = useTranslation();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);

  const { data, isFetching } = useProducts(
    q.trim().length >= 2 ? { q: q.trim(), perPage: 6, sort: 'relevance' } : { perPage: 0 }
  );
  const { data: partBrands } = usePartBrands();
  const suggestions = q.trim().length >= 2 ? (data?.data ?? []) : [];
  const brandById = new Map((partBrands ?? []).map((b) => [b.id, b]));

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  function go(slug: string) {
    setOpen(false);
    onNavigate?.();
    navigate(`/produit/${slug}`);
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted" aria-hidden />
        <input
          type="search"
          value={q}
          autoFocus={autoFocus}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOpen(false);
          }}
          placeholder={t('common.searchPlaceholder')}
          aria-label={t('common.search')}
          className="h-11 w-full rounded-xl border border-line bg-card pl-10 pr-10 text-sm text-ink shadow-soft placeholder:text-muted focus:border-volt-500 focus:outline-2 focus:outline-volt-500/30"
        />
        {isFetching && (
          <Loader2 className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted" aria-hidden />
        )}
      </div>

      {open && q.trim().length >= 2 && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-line bg-card shadow-lift">
          {suggestions.length === 0 && !isFetching ? (
            <p className="px-4 py-4 text-sm text-muted">{t('common.noResults')}</p>
          ) : (
            <ul className="max-h-80 overflow-y-auto">
              {suggestions.map((p) => (
                <li key={p.id}>
                  <button
                    onClick={() => go(p.slug)}
                    className={cn(
                      'flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-navy-50 dark:hover:bg-white/5'
                    )}
                  >
                    <BrandLogo name={brandById.get(p.part_brand_id)?.name ?? ''} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink">{p.name}</span>
                      <span className="block text-xs text-muted tnum">
                        {brandById.get(p.part_brand_id)?.name} · {t('common.reference')} : {p.ref}
                      </span>
                    </span>
                    <span className="text-sm font-bold text-ink tnum">{formatPrice(p.price)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {open && q.length > 0 && (
        <button
          onClick={() => {
            setQ('');
            setOpen(false);
          }}
          aria-label="Clear"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-muted hover:bg-navy-50 dark:hover:bg-white/10"
          tabIndex={-1}
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
