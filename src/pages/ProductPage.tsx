import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, ChevronLeft, ChevronRight, Check, PackageX, CircleAlert } from 'lucide-react';
import { useProduct, usePartBrands, useCategories, useProducts } from '@/hooks/useCatalog';
import { api } from '@/services/api';
import { useQuery } from '@tanstack/react-query';
import { formatPrice, discountPercent, versionLabel } from '@/services/format';
import { AddToCartButton, PartImage, ProductCard } from '@/components/product/ProductCard';
import { RatingStars } from '@/components/ui/RatingStars';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { Skeleton, EmptyState } from '@/components/ui';
import type { Product, VehicleVersion } from '@/types';

function Gallery({ product }: { product: Product }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const images = product.images.length ? product.images : [undefined];
  const many = images.length > 1;

  return (
    <div>
      <div
        className="relative flex aspect-[4/3] max-h-96 items-center justify-center overflow-hidden rounded-2xl border border-line bg-card"
        onClick={() => setZoom((z) => !z)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            setZoom((z) => !z);
          }
        }}
        role="button"
        tabIndex={0}
        aria-label="Zoom"
      >
        <PartImage
          src={images[index]}
          alt={product.name}
          className={`h-full w-full object-contain transition-transform duration-300 ${zoom ? 'scale-150 cursor-zoom-out' : 'cursor-zoom-in'}`}
        />
        {many && (
          <>
            <button
              onClick={(e) => { e.stopPropagation(); setIndex((i) => (i - 1 + images.length) % images.length); }}
              className="icon-button absolute left-2 bg-card/95 shadow-soft"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setIndex((i) => (i + 1) % images.length); }}
              className="icon-button absolute right-2 bg-card/95 shadow-soft"
              aria-label="Next image"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>
      {many && (
        <div className="mt-2 flex gap-2">
          {images.map((img, i) => (
            <button key={i} onClick={() => setIndex(i)} aria-label={`Image ${i + 1}`} aria-current={i === index ? 'true' : undefined} className="rounded-xl p-1">
              <PartImage
                src={img}
                alt=""
                className={`h-14 w-14 ${i === index ? 'ring-2 ring-primary' : 'opacity-60'}`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: product, isLoading } = useProduct(slug ?? '');
  const { data: partBrands } = usePartBrands();
  const { data: categories } = useCategories();
  const { data: versions } = useQuery({
    queryKey: ['all-versions'],
    queryFn: () => api.getVersionsFromCatalog(),
  });

  const [qty, setQty] = useState(1);

  const brand = (partBrands ?? []).find((b) => b.id === product?.part_brand_id);
  const category = (categories ?? []).find((c) => c.id === product?.category_id);
  const parentCategory = (categories ?? []).find((c) => c.id === category?.parent_id);
  const discount = product ? discountPercent(product.price, product.old_price) : 0;
  const inStock = (product?.stock ?? 0) > 0;

  // Compatible versions
  const compatible = useMemo(
    () => (versions ?? []).filter((v: VehicleVersion) => product?.fits_version_ids.includes(v.id)),
    [versions, product]
  );

  // Alternatives: same category, in stock, not this product
  const { data: alternativesData } = useProducts(
    product ? { categorySlug: category?.slug, perPage: 8, sort: 'relevance' } : { perPage: 0 }
  );
  const alternatives = (alternativesData?.data ?? [])
    .filter((p: Product) => p.id !== product?.id && p.stock > 0)
    .slice(0, 4);

  if (isLoading) {
    return (
      <div className="page-shell max-w-5xl space-y-4 py-8">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-80 rounded-2xl" />
          <div className="space-y-3">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="page-shell max-w-5xl py-8">
        <EmptyState
          icon={<PackageX className="h-10 w-10" />}
          title={t('common.noResults')}
          action={
            <Link to="/" className="font-semibold text-primary hover:underline">
              {t('notFound.goHome')}
            </Link>
          }
        />
      </div>
    );
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${brand?.name} - ${product.name}`,
    sku: product.ref,
    brand: { '@type': 'Brand', name: brand?.name },
    image: product.images,
    ...(!product.rating_is_demo && {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: product.rating_avg,
        reviewCount: product.rating_count,
      },
    }),
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: 'MAD',
      availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <div className="page-shell max-w-5xl py-8 sm:py-10">
      <Helmet>
        <title>{`${brand?.name} - ${product.name} ${product.ref} | Auto Hassani Pro`}</title>
        <meta name="description" content={`${product.name} ${brand?.name} Réf ${product.ref}. ${formatPrice(product.price)} — ${inStock ? t('common.inStock') : t('common.outOfStock')}.`} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-muted">
        <button onClick={() => navigate(-1)} aria-label={t('common.back')} className="icon-button me-2 border border-line bg-card">
          <ArrowLeft className="h-4 w-4" />
        </button>
        <Link to="/" className="rounded px-1 py-2 hover:text-primary">{t('common.home')}</Link>
        {parentCategory && (
          <>
            <span aria-hidden>/</span>
            <Link to={`/pieces-auto/c/${parentCategory.slug}`} className="rounded px-1 py-2 hover:text-primary">{parentCategory.name}</Link>
          </>
        )}
        {category && (
          <>
            <span aria-hidden>/</span>
            <Link to={`/pieces-auto/c/${category.slug}`} className="rounded px-1 py-2 hover:text-primary">{category.name}</Link>
          </>
        )}
        <span aria-hidden>/</span>
        <span className="truncate font-medium text-ink">{product.name}</span>
      </nav>

      <div className="grid gap-6 md:grid-cols-2">
        <Gallery product={product} />

        <div>
          <div className="flex items-center gap-2">
            <BrandLogo name={brand?.name ?? ''} src={brand?.logo} size="md" />
            <div>
              <p className="text-sm font-semibold text-ink">{brand?.name}</p>
              <p className="text-sm text-muted tnum">{t('common.reference')} : {product.ref}</p>
            </div>
          </div>

          <h1 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">{product.name}</h1>
          {!product.rating_is_demo && (
            <div className="mt-2">
              <RatingStars avg={product.rating_avg} count={product.rating_count} size={16} />
              <span className="ms-2 text-sm text-muted">{t('common.reviews')}</span>
            </div>
          )}

          {product.oem_refs.length > 0 && (
            <p className="mt-2 text-sm text-muted tnum">
              {t('common.oemRefs')} : {product.oem_refs.join(', ')}
            </p>
          )}

          {/* Price block */}
          <div className="mt-4 rounded-2xl border border-line bg-card p-4 shadow-soft">
            <div className="flex items-center gap-3">
              {product.old_price && inStock && (
                <span className="text-sm text-muted line-through tnum">{formatPrice(product.old_price)}</span>
              )}
              {discount > 0 && inStock && (
                <span className="rounded-full bg-primary px-2 py-1 text-xs font-bold text-on-primary tnum">-{discount}%</span>
              )}
            </div>
            <p className="mt-1 font-display text-3xl font-bold text-ink tnum">{formatPrice(product.price)}</p>
            <p className="text-xs text-muted">
              {product.price_is_estimate ? t('common.estimatedPrice') : null}
              {product.price_is_estimate && <span aria-hidden> · </span>}
              {product.vat_included ? t('common.vatIncluded') : t('common.vatUnknown')}
            </p>
            <p className={`mt-2 flex items-center gap-2 text-sm font-semibold ${product.stock_is_assumed ? 'text-warning' : inStock ? 'text-success' : 'text-danger'}`}>
              {product.stock_is_assumed ? <CircleAlert className="h-4 w-4" aria-hidden /> : inStock ? <Check className="h-4 w-4" aria-hidden /> : <PackageX className="h-4 w-4" aria-hidden />}
              {product.stock_is_assumed
                ? t('common.stockToConfirm')
                : inStock
                ? product.stock <= 3
                  ? t('common.onlyXLeft', { count: product.stock })
                  : t('common.inStock')
                : t('common.outOfStock')}
            </p>

            {inStock ? (
              <div className="mt-4 flex items-center gap-3">
                <label className="sr-only" htmlFor="pdp-qty">{t('common.quantity')}</label>
                <select
                  id="pdp-qty"
                  value={qty}
                  onChange={(e) => setQty(Number(e.target.value))}
                  className="select-control h-12 min-w-16 rounded-xl border border-line bg-card px-3 text-base text-ink tnum"
                >
                  {Array.from({ length: Math.min(product.stock, 10) }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
                <AddToCartButton product={product} qty={qty} size="lg" className="flex-1" />
              </div>
            ) : (
              <div className="mt-4">
                <AddToCartButton product={product} size="lg" className="w-full" />
              </div>
            )}
          </div>

          {/* Compatible vehicles */}
          <section className="mt-6">
            <h2 className="mb-3 font-display text-lg font-bold text-ink">
              {t('product.compatibleVehicles')} ({compatible.length})
            </h2>
            <ul className="grid gap-1 text-sm text-muted sm:grid-cols-2">
              {compatible.slice(0, 8).map((v) => (
                <li key={v.id} className="flex items-start gap-1.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
                  <span>{versionLabel(v)}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {/* Specs */}
      {Object.keys(product.specs).length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 font-display text-lg font-bold text-ink">{t('product.specs')}</h2>
          <div className="overflow-x-auto rounded-2xl border border-line bg-card">
            <table className="w-full text-sm">
              <tbody>
                {Object.entries(product.specs).map(([key, value], i) => (
                  <tr key={key} className={i % 2 === 0 ? 'bg-app' : ''}>
                    <th scope="row" className="px-4 py-2.5 text-start font-medium text-muted">{key}</th>
                    <td className="px-4 py-2.5 text-ink tnum">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Alternatives when out of stock */}
      {!inStock && (
        <section className="mt-8">
          <h2 className="mb-3 font-display text-lg font-bold text-ink">{t('product.alternatives')}</h2>
          {alternatives.length ? (
            <div className="space-y-3">
              {alternatives.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          ) : (
            <p className="text-sm text-muted">{t('product.noAlternatives')}</p>
          )}
        </section>
      )}

      {/* Related parts */}
      <section className="mt-8">
        <h2 className="mb-3 font-display text-lg font-bold text-ink">{t('product.relatedParts')}</h2>
        <div className="grid gap-3 lg:grid-cols-2">
          {alternatives.slice(0, 2).map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>
    </div>
  );
}
