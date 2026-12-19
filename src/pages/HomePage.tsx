import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Search,
  Car,
  Disc3,
  Droplets,
  Gauge,
  Battery,
  Lightbulb,
  CircleDot,
  Layers,
  Wind,
  CircleCheck,
  Truck,
} from 'lucide-react';
import { VehiclePicker } from '@/components/vehicle/VehiclePicker';
import { HeroBackgroundSlider } from '@/components/home/HeroBackgroundSlider';
import { BrandTile } from '@/components/ui/BrandLogo';
import { useVehicleBrands, useCategories, usePartBrands, useProducts } from '@/hooks/useCatalog';
import { useGarage } from '@/store';
import type { Category } from '@/types';

const categoryIcons: Record<string, React.ReactNode> = {
  freinage: <Disc3 className="h-6 w-6" aria-hidden />,
  filtres: <Layers className="h-6 w-6" aria-hidden />,
  courroies: <CircleDot className="h-6 w-6" aria-hidden />,
  'liquides-lubrifiants': <Droplets className="h-6 w-6" aria-hidden />,
  embrayage: <Gauge className="h-6 w-6" aria-hidden />,
  amortisseurs: <Wind className="h-6 w-6" aria-hidden />,
  eclairage: <Lightbulb className="h-6 w-6" aria-hidden />,
  batterie: <Battery className="h-6 w-6" aria-hidden />,
};

function CategoryCard({ cat, subs }: { cat: Category; subs: Category[] }) {
  const icon = categoryIcons[cat.slug] ?? <Car className="h-6 w-6" aria-hidden />;

  return (
    <article className="interactive-surface relative rounded-2xl border border-line bg-card p-4 shadow-soft">
      <Link to={`/pieces-auto/c/${cat.slug}`} className="group flex min-h-24 items-center gap-4 rounded-xl text-start">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary transition-colors group-hover:bg-primary group-hover:text-on-primary">
          {icon}
        </span>
        <span className="text-base font-semibold leading-tight text-ink">{cat.name}</span>
      </Link>
      {subs.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3">
          {subs.map((sub) => (
            <Link
              key={sub.id}
              to={`/pieces-auto/c/${sub.slug}`}
              className="inline-flex min-h-11 items-center rounded-full bg-surface-muted px-3 py-1 text-sm font-medium text-muted transition-colors hover:bg-primary-soft hover:text-primary"
            >
              {sub.name}
            </Link>
          ))}
        </div>
      )}
    </article>
  );
}

export default function HomePage() {
  const { t } = useTranslation();
  const { data: brands } = useVehicleBrands();
  const { data: categories } = useCategories();
  const { data: partBrands } = usePartBrands();
  const { data: featured } = useProducts({ perPage: 4, sort: 'discount' });
  const garageVehicle = useGarage((state) => state.vehicle);
  const topCategories = (categories ?? []).filter((category) => category.is_top);

  return (
    <div className="pb-12">
      <Helmet>
        <title>{`${t('home.heroTitle')} | Auto Hassani Pro`}</title>
        <meta name="description" content={t('home.heroSubtitle')} />
      </Helmet>

      <section className="relative overflow-hidden border-b border-line bg-navy-950">
        <HeroBackgroundSlider />
        <div className="page-shell relative z-10 grid gap-10 pb-20 pt-12 md:pb-20 md:pt-16 lg:grid-cols-[minmax(0,0.9fr)_minmax(28rem,1.1fr)] lg:items-center lg:py-20">
          <div className="max-w-2xl text-white">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-sm font-semibold text-white backdrop-blur-sm">
              <Car className="h-4 w-4" aria-hidden />
              {t('common.myGarage')}
            </span>
            <h1 className="font-display text-[clamp(2rem,6vw,4.5rem)] font-extrabold leading-[1.02] text-white drop-shadow-sm">
              {t('home.heroTitle')}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
              {t('home.heroSubtitle')}
            </p>
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-white">
              <span className="flex items-center gap-2">
                <CircleCheck className="h-5 w-5 text-white" aria-hidden />
                {t('common.inStock')}
              </span>
              <span className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-white" aria-hidden />
                {t('common.delivery')}
              </span>
            </div>
          </div>

          <div className="rounded-3xl border border-white/20 bg-surface/95 p-5 shadow-lift backdrop-blur-sm sm:p-7">
            <VehiclePicker />
            {garageVehicle && (
              <p className="mt-4 flex items-center justify-center gap-2 text-sm font-medium text-success">
                <CircleCheck className="h-4 w-4" aria-hidden />
                {t('common.myGarage')}
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="page-shell section-space">
        <h2 className="section-heading mb-6">{t('home.topBrands')}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 lg:gap-4">
          {(brands ?? []).map((brand) => (
            <BrandTile key={brand.id} name={brand.name} src={brand.logo} />
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-surface-muted/70">
        <div className="page-shell section-space">
          <h2 className="section-heading mb-6">{t('home.topCategories')}</h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {topCategories.map((category) => (
              <CategoryCard
                key={category.id}
                cat={category}
                subs={(categories ?? []).filter((item) => item.parent_id === category.id)}
              />
            ))}
          </div>
        </div>
      </section>

      {(featured?.data.length ?? 0) > 0 && (
        <section className="page-shell section-space">
          <h2 className="section-heading mb-6">{t('catalog.sortDiscount')}</h2>
          <div className="grid gap-4 lg:grid-cols-2">
            {featured!.data.slice(0, 4).map((product) => (
              <Link
                key={product.id}
                to={`/produit/${product.slug}`}
                className="interactive-surface flex min-h-28 items-center gap-4 rounded-2xl border border-line bg-card p-4 shadow-soft"
              >
                <img
                  src={product.images[0]}
                  alt={product.name}
                  width={80}
                  height={80}
                  loading="lazy"
                  className="h-20 w-20 rounded-xl bg-surface-muted object-contain p-2"
                  onError={(event) => (event.currentTarget.style.visibility = 'hidden')}
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-semibold leading-snug text-ink">{product.name}</span>
                  <span className="mt-1 block text-sm text-muted tnum">
                    {t('common.reference')} : {product.ref}
                  </span>
                </span>
                <Search className="h-5 w-5 shrink-0 text-primary" aria-hidden />
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="page-shell section-space pt-0">
        <h2 className="section-heading mb-6">{t('home.topPartBrands')}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-10">
          {(partBrands ?? []).map((brand) => (
            <BrandTile key={brand.id} name={brand.name} src={brand.logo} />
          ))}
        </div>
      </section>
    </div>
  );
}
