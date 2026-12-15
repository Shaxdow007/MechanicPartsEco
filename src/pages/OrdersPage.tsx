import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, Package, MessageCircle, Copy } from 'lucide-react';
import { loadOrders } from '@/services/orders';
import { whatsappUrl } from '@/services/whatsapp';
import { formatPrice, formatDateTime } from '@/services/format';
import { EmptyState, Button } from '@/components/ui';
import { pushToast } from '@/components/ui/Toast';
import type { Order } from '@/types';

export default function OrdersPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    setOrders(loadOrders());
  }, []);

  return (
    <div className="page-shell max-w-3xl py-8 sm:py-10">
      <Helmet><title>{`${t('orders.title')} | Auto Hassani Pro`}</title></Helmet>

      <div className="mb-4 flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          aria-label={t('common.back')}
          className="icon-button border border-line bg-card"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">{t('orders.title')}</h1>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={<Package className="h-10 w-10" />}
          title={t('orders.empty')}
          description={t('orders.emptyDesc')}
          action={<Button onClick={() => navigate('/')}>{t('common.continueShopping')}</Button>}
        />
      ) : (
        <ul className="space-y-3">
          {orders.map((o) => (
            <li key={o.number} className="rounded-2xl border border-line bg-card p-4 shadow-soft">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-display font-bold text-ink tnum">{o.number}</p>
                  <p className="text-sm text-muted tnum">{formatDateTime(o.createdAt)}</p>
                </div>
                <p className="font-display text-base font-bold text-ink tnum">{formatPrice(o.total)}</p>
              </div>
              <p className="mt-2 text-sm text-muted">
                {o.lines.length} {t('orders.articles')}
              </p>
              <ul className="mt-2 space-y-1 text-sm">
                {o.lines.map((l) => (
                  <li key={l.productId} className="flex justify-between gap-2">
                    <span className="min-w-0 flex-1 truncate text-muted">
                      {l.brand} - {l.name} <span className="tnum">× {l.qty}</span>
                    </span>
                    <span className="text-ink tnum">{formatPrice(l.lineTotal)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <a
                  href={whatsappUrl(o.message)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-wa-500 px-3 text-sm font-semibold text-white hover:bg-wa-600"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> {t('orders.viewMessage')}
                </a>
                <button
                  onClick={() => navigator.clipboard.writeText(o.message).then(() => pushToast(t('common.copied')))}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line px-3 text-sm font-semibold text-ink hover:bg-surface-subtle"
                >
                  <Copy className="h-3.5 w-3.5" /> {t('checkout.copyMessage')}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
