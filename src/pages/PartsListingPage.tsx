import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, ArrowUpDown, Car, PackageSearch, ChevronLeft } from 'lucide-react';
import { useVehicleBrands, useModels, useVersions, useCategories, usePartBrands, useProducts } from '@/hooks/useCatalog';
import { modelLabel, versionLabel, modelSlug, versionSlug } from '@/services/format';
import { ProductCard } from '@/components/product/ProductCard';
import { Skeleton, EmptyState, Button, Select } from '@/components/ui';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { useGarage } from '@/store';
import type { Product, SortKey, VehicleBrand, VehicleModel, VehicleVersion } from '@/types';
import { cn } from '@/lib/cn';

function useVehicleFromParams(brandSlug?: string, modelSlugP?: string, versionSlugP?: string) {
  const { data: brands } = useVehicleBrands();
  const brand = useMemo(
    () => (brands ?? []).find((b: VehicleBrand) => b.slug === brandSlug) ?? null,
    [brands, brandSlug]
  );
  const { data: models } = useModels(brand?.id ?? null);
  const model = useMemo(
    () => (models ?? []).find((m: VehicleModel) => modelSlug(m) === modelSlugP) ?? null,
    [models, modelSlugP]
  );
  const { data: versions } = useVersions(model?.id ?? null);
  const version = useMemo(
    () => (versions ?? []).find((v: VehicleVersion) => versionSlug(v) === versionSlugP) ?? null,
    [versions, versionSlugP]
  );
  return { brand, model, version };
}

function VehicleRecap({
  brand,
  model,
  version,
}: {
  brand: VehicleBrand | null;
  model: VehicleModel | null;
  version: VehicleVersion | null;
}) {
  const { t } = useTranslation();
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-line bg-card p-3 shadow-soft">
      <BrandLogo name={brand?.name ?? ''} src={brand?.logo} size="md" />
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted">{t('catalog.vehicleRecap')}</p>
        <p className="truncate text-sm font-semibold text-ink">
          {brand?.name} {model ? modelLabel(model) : ''} {version ? `— ${versionLabel(version)}` : ''}
        </p>
      </div>
      <Link to="/" className="shrink-0 text-sm font-medium text-volt-600 hover:underline">
        {t('catalog.changeVehicle')}
      </Link>
    </div>
  );
}

export default function PartsListingPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const params = useParams();
  const brandSlug = params.brandSlug;
  const modelSlugP = params.modelSlug;
  const versionSlugP = params.versionSlug;
  const categorySlug = params.categorySlug && params.categorySlug !== 'toutes-pieces' ? params.categorySlug : undefined;

  const isCategoryRoute = window.location.pathname.startsWith('/pieces-auto/c/');
  const { brand, model, version } = useVehicleFromParams(
    isCategoryRoute ? undefined : brandSlug,
    isCategoryRoute ? undefined : modelSlugP,
    isCategoryRoute ? undefined : versionSlugP
  );

  const versionId = version?.id;
  const setGarageVehicle = useGarage((s) => s.setVehicle);

  const [partBrandId, setPartBrandId] = useState<number | undefined>(undefined);
  const [sort, setSort] = useState<SortKey>('relevance');
  const [page, setPage] = useState(1);
  const perPage = 12;

  const { data: categories } = useCategories();
  const { data: partBrands } = usePartBrands();

  const category = useMemo(
    () => (categories ?? []).find((c) => c.slug === categorySlug) ?? null,
    [categories, categorySlug]
  );

  const { data, isFetching, isError } = useProducts({
    versionId,
    categorySlug,
    partBrandId,
    sort,
    page,
    perPage,
  });

  // Sync selection to garage so the picker can prefill
  useEffect(() => {
    if (brand && model && version) {
      setGarageVehicle({ brandId: brand.id, modelId: model.id, versionId: version.id });
    }
  }, [brand, model, version, setGarageVehicle]);

  useEffect(() => {
    setPage(1);
  }, [partBrandId, sort, categorySlug, versionId]);

  const products = data?.data ?? [];
  const total = data?.meta.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / perPage));

  const title = category
    ? `${category.name} — ${t('catalog.title')}`
    : `${t('catalog.title')}${brand ? ` — ${brand.name}` : ''}`;

  return (
    <div className="mx-auto max-w-5xl px-4 py-4">
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={`${title} — Auto Hassani Pro`} />
      </Helmet>

      {/* Title bar */}
      <div className="mb-4 flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          aria-label={t('common.back')}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-card text-ink active:scale-[0.97]"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="font-display text-xl font-bold text-ink">{t('catalog.title')}</h1>
      </div>

      {!isCategoryRoute && <div className="mb-4"><VehicleRecap brand={brand} model={model} version={version} /></div>}

      {category && (
        <p className="mb-4 text-sm text-muted">
          {t('common.category')} : <span className="font-semibold text-ink">{category.name}</span>
        </p>
      )}

      {/* Brand filter chips */}
      <section className="mb-4">
        <h2 className="mb-2 text-sm font-semibold text-ink">{t('catalog.filterByBrand')}</h2>
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setPartBrandId(undefined)}
            className={cn(
              'flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
              partBrandId === undefined
                ? 'border-volt-500 bg-volt-50 text-volt-700 dark:bg-volt-500/15 dark:text-volt-300'
                : 'border-line bg-card text-muted hover:border-navy-300'
            )}
          >
            {t('catalog.allBrands')}
          </button>
          {(partBrands ?? []).map((b) => (
            <button
              key={b.id}
              onClick={() => setPartBrandId(partBrandId === b.id ? undefined : b.id)}
              className={cn(
                'flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                partBrandId === b.id
                  ? 'border-volt-500 bg-volt-50 text-volt-700 dark:bg-volt-500/15 dark:text-volt-300'
                  : 'border-line bg-card text-muted hover:border-navy-300'
              )}
            >
              <BrandLogo name={b.name} src={b.logo} size="sm" className="h-5 w-5" />
              {b.name}
            </button>
          ))}
        </div>
      </section>

      {/* Sort + count */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted tnum">{t('catalog.resultsCount', { count: total })}</p>
        <div className="flex items-center gap-2">
          <ArrowUpDown className="h-4 w-4 text-muted" aria-hidden />
          <label className="sr-only" htmlFor="sort">{t('catalog.sort')}</label>
          <Select
            id="sort"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="h-9 w-40 text-xs sm:w-44"
          >
            <option value="relevance">{t('common.inStock')} / Pertinence</option>
            <option value="price-asc">{t('catalog.sortPriceAsc')}</option>
            <option value="price-desc">{t('catalog.sortPriceDesc')}</option>
            <option value="discount">{t('catalog.sortDiscount')}</option>
            <option value="brand">{t('catalog.sortBrand')}</option>
          </Select>
        </div>
      </div>

      {/* Products */}
      {isError ? (
        <EmptyState
          icon={<PackageSearch className="h-10 w-10" />}
          title={t('common.noResults')}
          description={t('common.noResultsDesc')}
        />
      ) : isFetching && products.length === 0 ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-2xl" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={<Car className="h-10 w-10" />}
          title={t('catalog.empty')}
          description={t('catalog.emptyDesc')}
          action={
            <Button variant="outline" onClick={() => navigate('/')}>
              {t('catalog.changeVehicle')}
            </Button>
          }
        />
      ) : (
        <>
          <div className="space-y-3">
            {products.map((p: Product) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>

          {totalPages > 1 && (
            <nav className="mt-6 flex items-center justify-center gap-2" aria-label="Pagination">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-card text-ink disabled:opacity-40"
                aria-label="Previous"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="px-3 text-sm text-muted tnum">
                {page} / {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-card text-ink disabled:opacity-40"
                aria-label="Next"
              >
                <ChevronLeft className="h-4 w-4 rotate-180" />
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
