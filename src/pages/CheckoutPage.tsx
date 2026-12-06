import { useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Lock, MessageCircle, Copy, Car } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCart, useGarage } from '@/store';
import { useProductsByIds, useVehicleBrands, useModels, useVersions, usePartBrands } from '@/hooks/useCatalog';
import { computeCartTotals } from '@/services/cart-totals';
import { formatPrice, modelLabel, versionLabel } from '@/services/format';
import { generateOrderNumber, buildOrderMessage, openWhatsApp } from '@/services/whatsapp';
import { saveOrder } from '@/services/orders';
import { Button, Input, Textarea, Label, FieldError, Skeleton } from '@/components/ui';
import { pushToast } from '@/components/ui/Toast';
import type { Order, OrderCustomer, Product, VehicleBrand, VehicleModel, VehicleVersion } from '@/types';
import { cn } from '@/lib/cn';

const phoneRegex = /^(?:\+212|0)([67])\d{8}$/;

const schema = z
  .object({
    fullName: z.string().min(3),
    phone: z.string().regex(phoneRegex),
    city: z.string().min(2),
    address: z.string().optional(),
    reception: z.enum(['livraison', 'retrait']),
    payment: z.enum(['livraison', 'magasin']),
    notes: z.string().optional(),
    vehicle: z.string().min(3),
  })
  .refine((data) => data.reception === 'retrait' || (data.address ?? '').trim().length >= 5, {
    path: ['address'],
  });

type FormValues = z.infer<typeof schema>;

export default function CheckoutPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const items = useCart((s) => s.items);
  const clearCart = useCart((s) => s.clear);
  const garageVehicle = useGarage((s) => s.vehicle);

  const { data: products, isLoading } = useProductsByIds(items.map((i) => i.id));
  const { data: partBrands } = usePartBrands();
  const brandNames = useMemo(
    () => new Map((partBrands ?? []).map((b) => [b.id, b.name])),
    [partBrands]
  );
  const byId = useMemo(() => new Map((products ?? []).map((p: Product) => [p.id, p])), [products]);

  const { data: brands } = useVehicleBrands();
  const { data: models } = useModels(garageVehicle?.brandId ?? null);
  const { data: versions } = useVersions(garageVehicle?.modelId ?? null);

  const garageVehicleLabel = useMemo(() => {
    if (!garageVehicle) return '';
    const b = (brands ?? []).find((x: VehicleBrand) => x.id === garageVehicle.brandId);
    const m = (models ?? []).find((x: VehicleModel) => x.id === garageVehicle.modelId);
    const v = (versions ?? []).find((x: VehicleVersion) => x.id === garageVehicle.versionId);
    if (!b || !m || !v) return '';
    return `${b.name} ${modelLabel(m)} — ${versionLabel(v)}`;
  }, [garageVehicle, brands, models, versions]);

  const [confirming, setConfirming] = useState(false);
  const [pendingOrder, setPendingOrder] = useState<Order | null>(null);

  const lines = items
    .map((item) => {
      const p = byId.get(item.id);
      return p && p.stock > 0 ? { p, qty: item.qty } : null;
    })
    .filter((x): x is { p: Product; qty: number } => x !== null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: {
      fullName: '',
      phone: '',
      city: '',
      address: '',
      notes: '',
      reception: 'livraison',
      payment: 'livraison',
      vehicle: garageVehicleLabel,
    },
  });

  const activeReception = watch('reception');

  const totals = computeCartTotals(
    lines.map(({ p, qty }) => ({ unitPrice: p.price, oldPrice: p.old_price, qty })),
    activeReception
  );

  function onSubmit(values: FormValues) {
    const orderNumber = generateOrderNumber();
    const createdAt = new Date().toISOString();
    const customer: OrderCustomer = {
      fullName: values.fullName,
      phone: values.phone,
      city: values.city,
      address: values.reception === 'livraison' ? values.address : undefined,
      reception: values.reception,
      payment: values.payment,
      notes: values.notes || undefined,
      vehicle: values.vehicle,
    };
    const cartLines = lines.map(({ p, qty }) => ({
      id: p.id,
      name: p.name,
      brand: brandNames.get(p.part_brand_id) ?? '',
      ref: p.ref,
      oemRefs: p.oem_refs,
      unitPrice: p.price,
      oldPrice: p.old_price,
      qty,
      stock: p.stock,
    }));
    const message = buildOrderMessage(orderNumber, createdAt, customer, cartLines);
    const totalsNow = computeCartTotals(cartLines, customer.reception);
    const order: Order = {
      number: orderNumber,
      createdAt,
      customer,
      lines: cartLines.map((l) => ({
        productId: l.id,
        name: l.name,
        brand: l.brand,
        ref: l.ref,
        oemRefs: l.oemRefs,
        unitPrice: l.unitPrice,
        oldPrice: l.oldPrice,
        qty: l.qty,
        lineTotal: Math.round(l.unitPrice * l.qty * 100) / 100,
        lineDiscount:
          l.oldPrice && l.oldPrice > l.unitPrice
            ? Math.round((l.oldPrice - l.unitPrice) * l.qty * 100) / 100
            : 0,
      })),
      subtotal: totalsNow.subtotal,
      discount: totalsNow.discount,
      deliveryFee: totalsNow.deliveryFee,
      total: totalsNow.total,
      message,
    };
    setPendingOrder(order);
    setConfirming(true);
  }

  if (items.length === 0 && !pendingOrder) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 text-center">
        <Helmet><title>{`${t('checkout.title')} | Auto Hassani Pro`}</title></Helmet>
        <p className="text-muted">{t('cart.empty')}</p>
        <Button className="mt-4" onClick={() => navigate('/')}>{t('common.continueShopping')}</Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-4 pb-16">
      <Helmet><title>{`${t('checkout.title')} | Auto Hassani Pro`}</title></Helmet>

      <div className="mb-4 flex items-center gap-3">
        <Link
          to="/panier"
          aria-label={t('common.back')}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-card text-ink"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="font-display text-xl font-bold text-ink">{t('checkout.title')}</h1>
        <span className="ms-auto inline-flex items-center gap-1.5 rounded-full bg-ok-50 px-3 py-1 text-xs font-semibold text-ok-700 dark:bg-ok-500/15 dark:text-ok-500">
          <Lock className="h-3.5 w-3.5" /> {t('cart.secure')}
        </span>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full rounded-2xl" />
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-6 md:grid-cols-[1fr_320px]">
          <div className="space-y-4">
            <div className="rounded-2xl border border-line bg-card p-4 shadow-soft">
              <Label htmlFor="fullName">{t('checkout.fullName')}</Label>
              <Input id="fullName" {...register('fullName')} autoComplete="name" />
              <FieldError message={errors.fullName && t('checkout.errors.fullName')} />

              <div className="mt-3">
                <Label htmlFor="phone">{t('checkout.phone')}</Label>
                <Input id="phone" type="tel" inputMode="tel" dir="ltr" placeholder="0612345678" {...register('phone')} autoComplete="tel" />
                <p className="mt-1 text-xs text-muted">{t('checkout.phoneHint')}</p>
                <FieldError message={errors.phone && t('checkout.errors.phone')} />
              </div>

              <div className="mt-3">
                <Label htmlFor="city">{t('checkout.city')}</Label>
                <Input id="city" {...register('city')} autoComplete="address-level2" />
                <FieldError message={errors.city && t('checkout.errors.city')} />
              </div>

              <div className="mt-3">
                <Label htmlFor="address" hint={activeReception === 'livraison' ? t('checkout.addressOptionalForPickup') : undefined}>
                  {t('checkout.address')}
                </Label>
                <Textarea id="address" rows={2} {...register('address')} />
                <FieldError message={errors.address && t('checkout.errors.address')} />
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-card p-4 shadow-soft">
              <Label>{t('checkout.reception')}</Label>
              <div className="grid grid-cols-2 gap-2">
                {(['livraison', 'retrait'] as const).map((mode) => (
                  <label
                    key={mode}
                    className={cn(
                      'flex h-11 cursor-pointer items-center justify-center rounded-xl border text-sm font-medium transition-colors',
                      activeReception === mode
                        ? 'border-volt-500 bg-volt-50 text-volt-700 dark:bg-volt-500/15 dark:text-volt-300'
                        : 'border-line bg-card text-muted'
                    )}
                  >
                    <input type="radio" value={mode} {...register('reception')} className="sr-only" />
                    {mode === 'livraison' ? t('checkout.receptionDelivery') : t('checkout.receptionPickup')}
                  </label>
                ))}
              </div>

              <div className="mt-3">
                <Label>{t('checkout.payment')}</Label>
                <div className="grid grid-cols-2 gap-2">
                  {(['livraison', 'magasin'] as const).map((mode) => (
                    <label
                      key={mode}
                      className={cn(
                        'flex h-11 cursor-pointer items-center justify-center rounded-xl border text-sm font-medium transition-colors',
                        watch('payment') === mode
                          ? 'border-volt-500 bg-volt-50 text-volt-700 dark:bg-volt-500/15 dark:text-volt-300'
                          : 'border-line bg-card text-muted'
                      )}
                    >
                      <input type="radio" value={mode} {...register('payment')} className="sr-only" />
                      {mode === 'livraison' ? t('checkout.paymentCod') : t('checkout.paymentStore')}
                    </label>
                  ))}
                </div>
              </div>

              <div className="mt-3">
                <Label htmlFor="notes">{t('checkout.notes')}</Label>
                <Textarea id="notes" rows={2} {...register('notes')} />
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-card p-4 shadow-soft">
              <Label htmlFor="vehicle">
                <span className="inline-flex items-center gap-1.5">
                  <Car className="h-4 w-4 text-volt-500" /> {t('checkout.vehicle')}
                </span>
              </Label>
              <Input
                id="vehicle"
                {...register('vehicle')}
                placeholder={t('checkout.vehiclePlaceholder')}
              />
              <FieldError message={errors.vehicle && t('checkout.errors.vehicle')} />
            </div>
          </div>

          {/* Summary */}
          <aside className="h-fit rounded-2xl border border-line bg-card p-4 shadow-soft md:sticky md:top-20">
            <h2 className="mb-3 font-display font-bold text-ink">{t('checkout.summary')}</h2>
            <ul className="mb-3 space-y-2 text-sm">
              {lines.map(({ p, qty }) => (
                <li key={p.id} className="flex justify-between gap-2">
                  <span className="min-w-0 flex-1 truncate text-muted">
                    {p.name} <span className="tnum">× {qty}</span>
                  </span>
                  <span className="font-medium text-ink tnum">{formatPrice(p.price * qty)}</span>
                </li>
              ))}
            </ul>
            <div className="space-y-1.5 border-t border-line pt-3 text-sm">
              <p className="flex justify-between">
                <span className="text-muted">{t('cart.subtotal')}</span>
                <span className="text-ink tnum">{formatPrice(totals.subtotal)}</span>
              </p>
              {totals.discount > 0 && (
                <p className="flex justify-between text-danger-500">
                  <span>{t('cart.discount')}</span>
                  <span className="tnum">-{formatPrice(totals.discount)}</span>
                </p>
              )}
              <p className="flex justify-between">
                <span className="text-muted">{t('cart.delivery')}</span>
                <span className="text-ink tnum">
                  {activeReception === 'retrait'
                    ? t('checkout.receptionPickup')
                    : totals.deliveryFee === 0
                      ? t('cart.freeDelivery')
                      : formatPrice(totals.deliveryFee)}
                </span>
              </p>
              <p className="flex justify-between border-t border-line pt-2 font-display text-base font-bold text-ink">
                <span>{t('cart.total')}</span>
                <span className="tnum">{formatPrice(totals.total)}</span>
              </p>
              <p className="text-xs text-muted">{t('cart.vatIncluded')}</p>
            </div>
            <Button type="submit" variant="whatsapp" size="lg" className="mt-4 w-full gap-2">
              <MessageCircle className="h-5 w-5" />
              {t('checkout.submit')}
            </Button>
          </aside>
        </form>
      )}

      {/* Confirm dialog */}
      <AnimatePresence>
        {confirming && pendingOrder && (
          <motion.div
            className="fixed inset-0 z-[80] flex items-end justify-center bg-navy-900/60 backdrop-blur-sm sm:items-center sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setConfirming(false)}
          >
            <motion.div
              className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-card p-5 shadow-lift sm:rounded-3xl"
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={t('checkout.confirmTitle')}
            >
              <h2 className="font-display text-lg font-bold text-ink">{t('checkout.confirmTitle')}</h2>
              <p className="mt-1 text-sm text-muted">{t('checkout.confirmDesc')}</p>
              <pre className="mt-3 max-h-72 overflow-y-auto whitespace-pre-wrap rounded-xl bg-app p-3 text-xs leading-relaxed text-ink">
                {pendingOrder.message}
              </pre>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    navigator.clipboard.writeText(pendingOrder.message).then(
                      () => pushToast(t('common.copied')),
                      () => pushToast('Copy failed', 'error')
                    );
                  }}
                >
                  <Copy className="h-4 w-4" /> {t('checkout.copyMessage')}
                </Button>
                <Button
                  type="button"
                  variant="whatsapp"
                  onClick={() => {
                    saveOrder(pendingOrder);
                    openWhatsApp(pendingOrder.message);
                    clearCart();
                    navigate(`/commande/${pendingOrder.number}`, { replace: true });
                  }}
                >
                  <MessageCircle className="h-4 w-4" /> {t('checkout.send')}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
