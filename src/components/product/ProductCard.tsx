import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { ShoppingCart, Check, PackageX, ImageOff, CircleCheck, CircleAlert } from 'lucide-react';
import type { Product } from '@/types';
import { usePartBrands } from '@/hooks/useCatalog';
import { useCart } from '@/store';
import { pushToast } from '@/components/ui/Toast';
import { useFlyToCart } from '@/hooks/useFlyToCart';
import { formatPrice, discountPercent } from '@/services/format';
import { RatingStars } from '@/components/ui/RatingStars';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { cn } from '@/lib/cn';

export function PartImage({ src, alt, className }: { src?: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <span className={cn('flex items-center justify-center rounded-xl bg-navy-50 text-muted dark:bg-white/5', className)}>
        <ImageOff className="h-5 w-5 opacity-50" aria-hidden />
      </span>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={cn('rounded-xl bg-navy-50 object-contain dark:bg-white/5', className)}
    />
  );
}

export function AddToCartButton({
  product,
  qty = 1,
  size = 'md',
  className,
}: {
  product: Product;
  qty?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const { t } = useTranslation();
  const add = useCart((s) => s.add);
  const fly = useFlyToCart();
  const [added, setAdded] = useState(false);

  if (product.stock <= 0) {
    return (
      <button
        disabled
        aria-disabled
        className={cn(
          'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-navy-100 px-4 text-sm font-semibold text-muted dark:bg-white/10',
          size === 'lg' ? 'h-13' : 'h-11',
          className
        )}
      >
        <PackageX className="h-4 w-4" aria-hidden />
        {t('common.outOfStockButton')}
      </button>
    );
  }

  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      onClick={() => {
        const clamped = Math.min(qty, product.stock);
        add(product.id, clamped);
        fly();
        setAdded(true);
        pushToast(`${product.name} — ${t('common.addToCart')}`);
        setTimeout(() => setAdded(false), 1200);
      }}
      className={cn(
        'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary font-semibold text-on-primary shadow-sm transition-colors duration-200 hover:bg-primary-hover active:bg-primary-active disabled:cursor-not-allowed disabled:opacity-60',
        size === 'lg' ? 'h-13 px-6' : size === 'sm' ? 'h-11 px-3 text-sm' : 'h-11 px-4 text-sm',
        className
      )}
    >
      {added ? <Check className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" aria-hidden />}
      {t('common.addToCart')}
    </motion.button>
  );
}

export function QtyAddToCart({ product }: { product: Product }) {
  const { t } = useTranslation();
  const [qty, setQty] = useState(1);
  const maxQty = Math.min(product.stock, 10);
  return (
    <div className="flex items-center gap-2">
      <label className="sr-only" htmlFor={`qty-${product.id}`}>{t('common.quantity')}</label>
      <select
        id={`qty-${product.id}`}
        value={qty}
        onChange={(e) => setQty(Number(e.target.value))}
        className="select-control h-11 min-w-14 rounded-xl border border-line bg-card px-3 text-base text-ink tnum"
      >
        {Array.from({ length: maxQty }, (_, i) => i + 1).map((n) => (
          <option key={n} value={n}>{n}</option>
        ))}
      </select>
      <AddToCartButton product={product} qty={qty} />
    </div>
  );
}

export function ProductCard({ product }: { product: Product }) {
  const { t } = useTranslation();
  const { data: partBrands } = usePartBrands();
  const brand = (partBrands ?? []).find((b) => b.id === product.part_brand_id);
  const discount = discountPercent(product.price, product.old_price);
  const inStock = product.stock > 0;

  return (
    <article
      className={cn(
        'interactive-surface group flex gap-3 rounded-2xl border border-line bg-card p-3 shadow-soft sm:gap-4 sm:p-4',
        !inStock && 'opacity-90'
      )}
    >
      <Link to={`/produit/${product.slug}`} className="relative shrink-0" tabIndex={-1} aria-hidden>
        <PartImage src={product.images[0]} alt={product.name} className="h-24 w-24 sm:h-28 sm:w-28" />
        {discount > 0 && inStock && (
          <span className="absolute -start-1 -top-1 rounded-full bg-primary px-2 py-1 text-xs font-bold text-on-primary tnum">
            -{discount}%
          </span>
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <Link to={`/produit/${product.slug}`} className="block">
              <h3 className="line-clamp-2 font-display text-base font-semibold leading-snug text-ink transition-colors group-hover:text-primary">
                {product.name}
              </h3>
            </Link>
            <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-muted">
              <BrandLogo name={brand?.name ?? ''} src={brand?.logo} size="sm" className="h-5 w-5" />
              <span className="font-medium">{brand?.name}</span>
              <span aria-hidden>·</span>
              <span className="tnum">{t('common.reference')} : {product.ref}</span>
            </p>
          </div>
          {!product.rating_is_demo && <RatingStars avg={product.rating_avg} count={product.rating_count} />}
        </div>

        <div className="mt-auto flex flex-col gap-2 pt-2 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              {product.old_price && inStock && (
                <span className="text-xs text-muted line-through tnum">{formatPrice(product.old_price)}</span>
              )}
              <span className="font-display text-lg font-bold text-ink tnum">{formatPrice(product.price)}</span>
            </div>
            <p className="text-xs text-muted">
              {product.price_is_estimate ? t('common.estimatedPrice') : null}
              {product.price_is_estimate && <span aria-hidden> · </span>}
              {product.vat_included ? t('common.vatIncluded') : t('common.vatUnknown')}
            </p>
            <p className={cn('mt-1 flex items-center gap-1.5 text-sm font-semibold', product.stock_is_assumed ? 'text-warning' : inStock ? 'text-success' : 'text-danger')}>
              {product.stock_is_assumed ? <CircleAlert className="h-4 w-4" aria-hidden /> : inStock ? <CircleCheck className="h-4 w-4" aria-hidden /> : <PackageX className="h-4 w-4" aria-hidden />}
              {product.stock_is_assumed
                ? t('common.stockToConfirm')
                : inStock
                ? product.stock <= 3
                  ? t('common.onlyXLeft', { count: product.stock })
                  : t('common.inStock')
                : t('common.outOfStock')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/produit/${product.slug}`}
              className="inline-flex h-11 items-center rounded-xl border border-line bg-card px-3 text-sm font-semibold text-ink transition-colors hover:border-navy-400 hover:bg-surface-subtle active:scale-[0.98]"
            >
              {t('common.details')}
            </Link>
            {inStock && <QtyAddToCart product={product} />}
          </div>
        </div>
      </div>
    </article>
  );
}
