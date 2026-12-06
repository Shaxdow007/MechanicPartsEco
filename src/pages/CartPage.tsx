import { useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, Lock, ShoppingCart, X, AlertTriangle, Minus, Plus, Trash2 } from 'lucide-react';
import { useCart } from '@/store';
import { useProductsByIds } from '@/hooks/useCatalog';
import { formatPrice, discountPercent } from '@/services/format';
import { computeCartTotals } from '@/services/cart-totals';
import { PartImage } from '@/components/product/ProductCard';
import { Button, Skeleton, EmptyState } from '@/components/ui';
import { pushToast } from '@/components/ui/Toast';
import type { Product } from '@/types';

export default function CartPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const items = useCart((s) => s.items);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const warned = useRef(false);

  const { data: products, isLoading } = useProductsByIds(items.map((i) => i.id));
  const byId = useMemo(() => new Map((products ?? []).map((p: Product) => [p.id, p])), [products]);

  // Auto-fix: remove out-of-stock products, clamp quantities, refresh prices
  useEffect(() => {
    if (!products || warned.current) return;
    let changed = false;
    for (const item of items) {
      const p = byId.get(item.id);
      if (!p) continue;
      if (p.stock <= 0) {
        remove(item.id);
        changed = true;
        pushToast(`${p.name} — ${t('cart.outOfStockWarning')}`, 'error');
      } else if (item.qty > p.stock) {
        setQty(item.id, p.stock);
        changed = true;
        pushToast(`${p.name} — ${t('cart.qtyAdjusted')}`, 'error');
      }
    }
    if (changed) warned.current = true;
  }, [products, items, byId, remove, setQty, t]);

  // Price-change detection (display only)
  const priceChangedIds = useMemo(() => {
    const changed = new Set<number>();
    if (!products) return changed;
    for (const item of items) {
      const p = byId.get(item.id);
      if (!p) continue;
      const stored = (window as unknown as { __apm_prices?: Map<number, number> }).__apm_prices?.get(item.id);
      if (stored !== undefined && stored !== p.price) changed.add(item.id);
    }
    return changed;
  }, [products, items, byId]);

  useEffect(() => {
    if (!products) return;
    const map = (window as unknown as { __apm_prices?: Map<number, number> }).__apm_prices ?? new Map();
    for (const item of items) {
      const p = byId.get(item.id);
      if (p && !map.has(item.id)) map.set(item.id, p.price);
    }
    (window as unknown as { __apm_prices?: Map<number, number> }).__apm_prices = map;
  }, [products, items, byId]);

  const lines = items
    .map((item) => {
      const p = byId.get(item.id);
      if (!p || p.stock <= 0) return null;
      return { item, p };
    })
    .filter((x): x is { item: typeof items[number]; p: Product } => x !== null);

  const totals = computeCartTotals(
    lines.map(({ p, item }) => ({ unitPrice: p.price, oldPrice: p.old_price, qty: item.qty })),
    'livraison'
  );

  function trackPriceBeforeNavigate() {
    // Prices are re-checked on the cart every visit; nothing to persist
    navigate('/commande');
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-4 pb-28">
      <Helmet><title>{`${t('cart.title')} | Auto Hassani Pro`}</title></Helmet>

      <div className="mb-4 flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          aria-label={t('common.back')}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-card text-ink active:scale-[0.97]"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="font-display text-xl font-bold text-ink">{t('cart.title')}</h1>
        <span className="ms-auto inline-flex items-center gap-1.5 rounded-full bg-ok-50 px-3 py-1 text-xs font-semibold text-ok-700 dark:bg-ok-500/15 dark:text-ok-500">
          <Lock className="h-3.5 w-3.5" /> {t('cart.secure')}
        </span>
      </div>

      {lines.length > 0 && (
        <div className="mb-4 rounded-2xl border border-line bg-card p-4 shadow-soft">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted">{t('cart.total')}</p>
              <p className="font-display text-2xl font-bold text-ink tnum">{formatPrice(totals.total)}</p>
              <p className="text-xs text-muted">{t('cart.vatIncluded')}</p>
            </div>
            <Button variant="primary" size="lg" onClick={trackPriceBeforeNavigate}>
              {t('cart.checkout')}
            </Button>
          </div>
        </div>
      )}

      {isLoading && items.length > 0 ? (
        <div className="space-y-3">
          {items.map((i) => <Skeleton key={i.id} className="h-28 w-full rounded-2xl" />)}
        </div>
      ) : lines.length === 0 ? (
        <EmptyState
          icon={<ShoppingCart className="h-12 w-12" />}
          title={t('cart.empty')}
          description={t('cart.emptyDesc')}
          action={
            <Button onClick={() => navigate('/')}>{t('common.continueShopping')}</Button>
          }
        />
      ) : (
        <ul className="space-y-3">
          {lines.map(({ item, p }) => {
            const lineTotal = p.price * item.qty;
            const disc = discountPercent(p.price, p.old_price);
            return (
              <li
                key={item.id}
                className="relative flex gap-3 rounded-2xl border border-line bg-card p-3 shadow-soft"
              >
                <button
                  onClick={() => remove(item.id)}
                  aria-label={t('cart.remove')}
                  className="absolute end-2 top-2 rounded-lg p-1.5 text-muted hover:bg-danger-50 hover:text-danger-500 dark:hover:bg-danger-500/15"
                >
                  <X className="h-4 w-4" />
                </button>

                <Link to={`/produit/${p.slug}`} className="shrink-0">
                  <PartImage src={p.images[0]} alt={p.name} className="h-20 w-20" />
                </Link>

                <div className="min-w-0 flex-1 pe-6">
                  <Link to={`/produit/${p.slug}`}>
                    <h3 className="truncate text-sm font-semibold text-ink">{p.name}</h3>
                  </Link>
                  <p className="text-xs text-muted tnum">{t('common.reference')} : {p.ref}</p>

                  {priceChangedIds.has(item.id) && (
                    <p className="mt-1 flex items-start gap-1 text-xs font-medium text-warn-600">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      {t('cart.priceChanged')}
                    </p>
                  )}

                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 rounded-xl border border-line">
                      <button
                        onClick={() => setQty(item.id, item.qty - 1)}
                        className="flex h-9 w-9 items-center justify-center text-ink disabled:opacity-30"
                        disabled={item.qty <= 1}
                        aria-label="Minus"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold text-ink tnum">{item.qty}</span>
                      <button
                        onClick={() => setQty(item.id, Math.min(item.qty + 1, p.stock))}
                        className="flex h-9 w-9 items-center justify-center text-ink disabled:opacity-30"
                        disabled={item.qty >= p.stock}
                        aria-label="Plus"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="text-end">
                      <p className="text-xs text-muted tnum">
                        {formatPrice(p.price)} × {item.qty}
                      </p>
                      <p className="font-display text-base font-bold text-ink tnum">{formatPrice(lineTotal)}</p>
                    </div>
                  </div>
                  {disc > 0 && (
                    <p className="mt-1 text-xs font-semibold text-danger-500 tnum">
                      -{disc}% vs {formatPrice(p.old_price!)}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Sticky bottom bar (mobile) */}
      {lines.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-header/95 p-4 backdrop-blur-md md:hidden">
          <div className="flex items-center gap-3">
            <div>
              <p className="text-xs text-muted">{t('cart.total')}</p>
              <p className="font-display text-lg font-bold text-ink tnum">{formatPrice(totals.total)}</p>
            </div>
            <Button variant="primary" size="lg" className="flex-1" onClick={trackPriceBeforeNavigate}>
              {t('cart.checkout')}
            </Button>
          </div>
        </div>
      )}

      {/* Free delivery hint */}
      {lines.length > 0 && totals.deliveryFee > 0 && (
        <p className="mt-4 flex items-center gap-2 text-sm text-muted">
          <Trash2 className="h-4 w-4 opacity-0" aria-hidden />
          {t('cart.freeFrom', { amount: formatPrice(600) })}
        </p>
      )}
    </div>
  );
}
