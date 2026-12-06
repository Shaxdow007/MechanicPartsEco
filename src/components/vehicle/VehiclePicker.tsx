import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, ChevronsUpDown, Search, Check, Car } from 'lucide-react';
import { useVehicleBrands, useModels, useVersions } from '@/hooks/useCatalog';
import { modelLabel, versionLabel, modelSlug, versionSlug } from '@/services/format';
import { useGarage } from '@/store';
import { pushToast } from '@/components/ui/Toast';
import type { VehicleBrand, VehicleModel, VehicleVersion } from '@/types';
import { cn } from '@/lib/cn';

interface OptionRow {
  value: number;
  label: string;
  hint?: string;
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

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-[80] bg-navy-900/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="fixed inset-x-0 bottom-0 z-[90] mx-auto max-h-[75vh] w-full max-w-lg rounded-t-3xl bg-card shadow-lift"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            role="dialog"
            aria-modal="true"
            aria-label={title}
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h3 className="font-display font-semibold text-ink">{title}</h3>
              <button
                onClick={onClose}
                className="rounded-lg p-2 text-muted hover:bg-navy-50 dark:hover:bg-white/10"
                aria-label="Fermer"
              >
                <ChevronDown className="h-5 w-5" />
              </button>
            </div>
            <div className="p-4 pb-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  autoFocus
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={title}
                  className="h-11 w-full rounded-xl border border-line bg-app pl-9 text-sm text-ink focus:border-volt-500 focus:outline-2 focus:outline-volt-500/30"
                />
              </div>
            </div>
            <ul className="max-h-[50vh] overflow-y-auto px-2 pb-6">
              {loading && <li className="px-4 py-3 text-sm text-muted">…</li>}
              {filtered.map((o) => (
                <li key={o.value}>
                  <button
                    onClick={() => onSelect(o.value)}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-start transition-colors hover:bg-navy-50 dark:hover:bg-white/5"
                  >
                    <span>
                      <span className="block text-sm font-medium text-ink">{o.label}</span>
                      {o.hint && <span className="block text-xs text-muted">{o.hint}</span>}
                    </span>
                    <Check className="h-4 w-4 text-volt-500 opacity-0" />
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
    </AnimatePresence>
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
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted">{label}</span>
      <button
        onClick={onClick}
        disabled={disabled}
        className={cn(
          'flex h-12 w-full items-center justify-between rounded-xl border border-line bg-card px-4 text-start text-sm transition-colors focus:border-volt-500 focus:outline-2 focus:outline-volt-500/30 disabled:opacity-50',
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
        options={(brands ?? []).map((b: VehicleBrand) => ({ value: b.id, label: b.name }))}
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
          hint: v.fuel === 'diesel' ? 'Diesel' : 'Essence',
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
        'flex h-13 w-full items-center justify-center gap-2 rounded-xl font-display text-base font-bold transition-all active:scale-[0.98]',
        ready
          ? 'bg-signal-400 text-white shadow-lg shadow-signal-400/30 hover:bg-signal-500'
          : 'cursor-not-allowed bg-navy-100 text-muted dark:bg-white/10'
      )}
    >
      <Car className="h-5 w-5" aria-hidden />
      {t('home.search')}
    </button>
  );
}
