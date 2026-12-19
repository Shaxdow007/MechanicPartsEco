import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, ChevronsUpDown, Search, Check, Car } from 'lucide-react';
import { useVehicleBrands, useModels, useVersions } from '@/hooks/useCatalog';
import { modelLabel, versionLabel, modelSlug, versionSlug } from '@/services/format';
import { useGarage } from '@/store';
import { pushToast } from '@/components/ui/Toast';
import { BrandLogo } from '@/components/ui/BrandLogo';
import type { VehicleBrand, VehicleModel, VehicleVersion } from '@/types';
import { cn } from '@/lib/cn';

interface OptionRow {
  value: number;
  label: string;
  hint?: string;
  image?: string;
}

function BottomSheet({
  open,
  title,
  loading,
  options,
  onSelect,
  onClose,
}: {
  open: boolean;
  title: string;
  loading?: boolean;
  options: OptionRow[];
  onSelect: (value: number) => void;
  onClose: () => void;
}) {
  const [q, setQ] = useState('');
  const { t } = useTranslation();
  const filtered = useMemo(
    () => options.filter((o) => o.label.toLowerCase().includes(q.trim().toLowerCase())),
    [options, q]
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-[120] bg-navy-950/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="safe-bottom fixed inset-x-0 bottom-0 z-[130] mx-auto max-h-[min(78dvh,44rem)] w-full max-w-lg rounded-t-3xl border border-line bg-card shadow-lift"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label={title}
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
              <button
                onClick={onClose}
                className="icon-button"
                aria-label={t('common.close')}
              >
                <ChevronDown className="h-5 w-5" />
              </button>
            </div>
            <div className="p-4 pb-2">
              <div className="relative">
                <Search className="pointer-events-none absolute start-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden />
                <input
                  autoFocus
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={title}
                  className="min-h-12 w-full rounded-xl border border-line bg-app ps-10 pe-4 text-base text-ink placeholder:text-muted focus:border-primary focus:outline-none focus:ring-3 focus:ring-ring/25"
                />
              </div>
            </div>
            <ul className="max-h-[50dvh] overflow-y-auto px-2 pb-6" role="listbox">
              {loading && <li className="px-4 py-3 text-sm text-muted">…</li>}
              {filtered.map((o) => (
                <li key={o.value}>
                  <button
                    onClick={() => onSelect(o.value)}
                    className="flex min-h-12 w-full items-center justify-between rounded-xl px-3 py-3 text-start transition-colors hover:bg-surface-muted"
                    role="option"
                    aria-selected="false"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      {o.image && <BrandLogo name={o.label} src={o.image} size="sm" />}
                      <span className="min-w-0">
                      <span className="block text-base font-medium text-ink">{o.label}</span>
                      {o.hint && <span className="block text-sm text-muted">{o.hint}</span>}
                      </span>
                    </span>
                    <Check className="h-4 w-4 text-primary opacity-0" aria-hidden />
                  </button>
                </li>
              ))}
              {!loading && filtered.length === 0 && (
                <li className="px-4 py-3 text-sm text-muted">{t('common.noResults')}</li>
              )}
            </ul>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}

function PickerButton({
  label,
  value,
  placeholder,
  disabled,
  onClick,
}: {
  label: string;
  value?: string;
  placeholder: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <div>
      <span className="mb-2 block text-sm font-semibold text-ink">{label}</span>
      <button
        onClick={onClick}
        disabled={disabled}
        className={cn(
          'flex min-h-12 w-full items-center justify-between rounded-xl border border-line bg-card px-4 text-start text-base transition-colors hover:border-navy-400 focus:border-primary focus:outline-none focus:ring-3 focus:ring-ring/25 disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-60',
          value ? 'font-medium text-ink' : 'text-muted'
        )}
      >
        {value ?? placeholder}
        <ChevronsUpDown className="h-4 w-4 shrink-0 text-muted" aria-hidden />
      </button>
    </div>
  );
}

export function VehiclePicker({ compact = false }: { compact?: boolean }) {
  const { t } = useTranslation();
  const { data: brands, isLoading: loadingBrands } = useVehicleBrands();
  const [brandId, setBrandId] = useState<number | null>(null);
  const [modelId, setModelId] = useState<number | null>(null);
  const [versionId, setVersionId] = useState<number | null>(null);
  const [sheet, setSheet] = useState<'brand' | 'model' | 'version' | null>(null);

  const { data: models, isLoading: loadingModels } = useModels(brandId);
  const { data: versions, isLoading: loadingVersions } = useVersions(modelId);

  const brand = (brands ?? []).find((b: VehicleBrand) => b.id === brandId);
  const model = (models ?? []).find((m: VehicleModel) => m.id === modelId);
  const version = (versions ?? []).find((v: VehicleVersion) => v.id === versionId);
  return (
    <div className={cn('w-full', compact ? '' : 'space-y-3')}>
      <PickerButton
        label={t('home.brand')}
        value={brand?.name}
        placeholder={loadingBrands ? t('common.loading') : t('home.brandPlaceholder')}
        onClick={() => setSheet('brand')}
      />
      <PickerButton
        label={t('home.model')}
        value={model ? modelLabel(model) : undefined}
        placeholder={brandId ? (loadingModels ? t('common.loading') : t('home.modelPlaceholder')) : t('home.selectModelFirst')}
        disabled={!brandId}
        onClick={() => brandId && setSheet('model')}
      />
      <PickerButton
        label={t('home.version')}
        value={version ? versionLabel(version) : undefined}
        placeholder={modelId ? (loadingVersions ? t('common.loading') : t('home.versionPlaceholder')) : t('home.selectModelFirst')}
        disabled={!modelId}
        onClick={() => modelId && setSheet('version')}
      />

      <BottomSheet
        open={sheet === 'brand'}
        title={t('home.brand')}
        loading={loadingBrands}
        options={(brands ?? []).map((b: VehicleBrand) => ({ value: b.id, label: b.name, image: b.logo }))}
        onSelect={(id) => {
          setBrandId(id);
          setModelId(null);
          setVersionId(null);
          setSheet('model');
        }}
        onClose={() => setSheet(null)}
      />
      <BottomSheet
        open={sheet === 'model'}
        title={t('home.model')}
        loading={loadingModels}
        options={(models ?? []).map((m: VehicleModel) => ({ value: m.id, label: modelLabel(m) }))}
        onSelect={(id) => {
          setModelId(id);
          setVersionId(null);
          setSheet('version');
        }}
        onClose={() => setSheet(null)}
      />
      <BottomSheet
        open={sheet === 'version'}
        title={t('home.version')}
        loading={loadingVersions}
        options={(versions ?? []).map((v: VehicleVersion) => ({
          value: v.id,
          label: versionLabel(v),
          hint: v.fuel === 'non renseigné' ? undefined : v.fuel === 'diesel' ? 'Diesel' : v.fuel === 'hybride' ? 'Hybride' : 'Essence',
        }))}
        onSelect={(id) => {
          setVersionId(id);
          setSheet(null);
        }}
        onClose={() => setSheet(null)}
      />

      <VehiclePickerSubmit
        brand={brand ?? null}
        model={model ?? null}
        version={version ?? null}
      />
    </div>
  );
}

function VehiclePickerSubmit({
  brand,
  model,
  version,
}: {
  brand: VehicleBrand | null;
  model: VehicleModel | null;
  version: VehicleVersion | null;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const setVehicle = useGarage((s) => s.setVehicle);
  const ready = brand !== null && model !== null && version !== null;

  return (
    <button
      disabled={!ready}
      onClick={() => {
        if (!ready) return;
        setVehicle({ brandId: brand.id, modelId: model.id, versionId: version.id });
        pushToast(t('home.savedToGarage'));
        navigate(`/pieces-auto/${brand.slug}/${modelSlug(model)}/${versionSlug(version)}/toutes-pieces`);
      }}
      className={cn(
        'flex min-h-12 w-full items-center justify-center gap-2 rounded-xl font-display text-base font-bold transition-[color,background-color,box-shadow,transform] duration-200 ease-out active:scale-[0.98]',
        ready
          ? 'bg-primary text-on-primary shadow-sm hover:bg-primary-hover'
          : 'cursor-not-allowed bg-surface-muted text-muted'
      )}
    >
      <Car className="h-5 w-5" aria-hidden />
      {t('home.search')}
    </button>
  );
}
