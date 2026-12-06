import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search, Car, Disc3, Droplets, Gauge, Battery, Lightbulb, CircleDot, Layers, Wind } from 'lucide-react';
import { VehiclePicker } from '@/components/vehicle/VehiclePicker';
import { BrandTile } from '@/components/ui/BrandLogo';
import { useVehicleBrands, useCategories, usePartBrands, useProducts } from '@/hooks/useCatalog';
import { useGarage } from '@/store';
import { modelSlug, versionSlug } from '@/services/format';
import type { Category } from '@/types';

const categoryIcons: Record<string, React.ReactNode> = {
  freinage: <Disc3 className="h-6 w-6" />,
  filtres: <Layers className="h-6 w-6" />,
  courroies: <CircleDot className="h-6 w-6" />,
  'liquides-lubrifiants': <Droplets className="h-6 w-6" />,
  embrayage: <Gauge className="h-6 w-6" />,
  amortisseurs: <Wind className="h-6 w-6" />,
  eclairage: <Lightbulb className="h-6 w-6" />,
  batterie: <Battery className="h-6 w-6" />,
};

function CategoryCard({ cat, subs }: { cat: Category; subs: Category[] }) {
  const icon = categoryIcons[cat.slug] ?? <Car className="h-6 w-6" />;
  return (
    <div className="relative rounded-2xl border border-line bg-card p-3 shadow-soft transition-shadow hover:shadow-lift">
      <Link to={`/pieces-auto/c/${cat.slug}`} className="flex flex-col items-center gap-2 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 text-signal-400 dark:bg-white/10">
          {icon}
        </span>
        <span className="text-xs font-semibold leading-tight text-ink sm:text-sm">{cat.name}</span>
      </Link>
      {subs.length > 0 && (
        <div className="mt-2 flex flex-wrap justify-center gap-1">
          {subs.map((s) => (
            <Link
              key={s.id}
              to={`/pieces-auto/c/${s.slug}`}
              className="rounded-full bg-navy-50 px-2 py-0.5 text-[10px] text-muted transition-colors hover:bg-volt-50 hover:text-volt-600 dark:bg-white/5 dark:hover:bg-volt-500/15"
            >
              {s.name}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function HomePage() {
  const { t } = useTranslation();
  const { data: brands } = useVehicleBrands();
  const { data: categories } = useCategories();
  const { data: partBrands } = usePartBrands();
  const { data: featured } = useProducts({ perPage: 4, sort: 'discount' });
  const garageVehicle = useGarage((s) => s.vehicle);

  const topCategories = (categories ?? []).filter((c) => c.is_top);

  return (
    <div className="pb-8">
      <Helmet>
        <title>{`${t('home.heroTitle')} | Auto Hassani Pro`}</title>
        <meta name="description" content={t('home.heroSubtitle')} />
      </Helmet>

      {/* Hero: vehicle picker */}
      <section className="bg-gradient-to-b from-navy-900 via-navy-800 to-navy-900 px-4 pb-10 pt-8 text-white sm:pt-12">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="font-display text-2xl font-bold leading-tight sm:text-3xl">
            {t('home.heroTitle')}
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-navy-200">{t('home.heroSubtitle')}</p>
        </div>
        <div className="mx-auto mt-6 max-w-xl rounded-3xl bg-card p-4 shadow-lift sm:p-6">
          <VehiclePicker />
          {garageVehicle && (
            <p className="mt-3 text-center text-xs text-muted">
              ✓ {t('common.myGarage')}
            </p>
          )}
        </div>
      </section>

      {/* Top manufacturers */}
      <section className="mx-auto max-w-7xl px-4 py-8">
        <h2 className="mb-4 font-display text-lg font-bold text-ink">{t('home.topBrands')}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {(brands ?? []).map((b) => (
            <BrandTile key={b.id} name={b.name} src={b.logo} />
          ))}
        </div>
      </section>

      {/* Most searched categories */}
      <section className="mx-auto max-w-7xl px-4 py-4">
        <h2 className="mb-4 font-display text-lg font-bold text-ink">{t('home.topCategories')}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {topCategories.map((cat) => (
            <CategoryCard
              key={cat.id}
              cat={cat}
              subs={(categories ?? []).filter((c) => c.parent_id === cat.id)}
            />
          ))}
        </div>
      </section>

      {/* Featured deals */}
      {(featured?.data.length ?? 0) > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-4">
          <h2 className="mb-4 font-display text-lg font-bold text-ink">
            {t('catalog.sortDiscount')}
          </h2>
          <div className="grid gap-3 lg:grid-cols-2">
            {featured!.data.slice(0, 4).map((p) => (
              <Link
                key={p.id}
                to={`/produit/${p.slug}`}
                className="flex items-center gap-3 rounded-2xl border border-line bg-card p-3 shadow-soft transition-shadow hover:shadow-lift"
              >
                <img
                  src={p.images[0]}
                  alt=""
                  loading="lazy"
                  className="h-16 w-16 rounded-xl bg-navy-50 object-contain dark:bg-white/5"
                  onError={(e) => (e.currentTarget.style.visibility = 'hidden')}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-ink">{p.name}</span>
                  <span className="text-xs text-muted tnum">{t('common.reference')} : {p.ref}</span>
                </span>
                <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Parts brands */}
      <section className="mx-auto max-w-7xl px-4 py-4">
        <h2 className="mb-4 font-display text-lg font-bold text-ink">{t('home.topPartBrands')}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-10">
          {(partBrands ?? []).map((b) => (
            <BrandTile key={b.id} name={b.name} src={b.logo} />
          ))}
        </div>
      </section>
    </div>
  );
}
