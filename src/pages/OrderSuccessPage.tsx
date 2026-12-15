import { useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { CheckCircle2, MessageCircle, Copy, Home, Wrench } from 'lucide-react';
import { loadOrders } from '@/services/orders';
import { whatsappUrl } from '@/services/whatsapp';
import { Button } from '@/components/ui';
import { pushToast } from '@/components/ui/Toast';

export default function OrderSuccessPage() {
  const { number } = useParams<{ number: string }>();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const order = loadOrders().find((o) => o.number === number);

  useEffect(() => {
    // Best effort re-open of WhatsApp if it failed on checkout
    if (order && !sessionStorage.getItem(`wa-opened-${order.number}`)) {
      sessionStorage.setItem(`wa-opened-${order.number}`, '1');
    }
  }, [order]);

  return (
    <div className="page-shell max-w-lg py-12 text-center sm:py-16">
      <Helmet><title>{`${t('checkout.successTitle')} | Auto Hassani Pro`}</title></Helmet>
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success-soft text-success">
        <CheckCircle2 className="h-9 w-9" />
      </span>
      <h1 className="mt-4 font-display text-2xl font-bold text-ink">{t('checkout.successTitle')}</h1>
      <p className="mt-2 text-base text-muted">{t('checkout.successDesc')}</p>

      <div className="mt-6 rounded-2xl border border-line bg-card p-5 shadow-soft">
        <p className="text-sm text-muted">{t('checkout.orderNumber')}</p>
        <p className="mt-1 font-display text-xl font-bold text-ink tnum">{number}</p>

        {order && (
          <div className="mt-4 grid grid-cols-2 gap-3">
            <a
              href={whatsappUrl(order.message)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-wa-500 text-sm font-semibold text-white hover:bg-wa-600"
            >
              <MessageCircle className="h-4 w-4" /> {t('checkout.resend')}
            </a>
            <button
              onClick={() =>
                navigator.clipboard.writeText(order.message).then(() => pushToast(t('common.copied')))
              }
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line text-sm font-medium text-ink hover:border-navy-300"
            >
              <Copy className="h-4 w-4" /> {t('checkout.copyMessage')}
            </button>
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button variant="outline" onClick={() => navigate('/mes-commandes')}>
          <Wrench className="h-4 w-4" /> {t('common.myOrders')}
        </Button>
        <Button onClick={() => navigate('/')}>
          <Home className="h-4 w-4" /> {t('notFound.goHome')}
        </Button>
      </div>

      <p className="mt-6 text-sm text-muted">
        <Link to="/contact" className="inline-flex min-h-11 items-center rounded-lg px-2 font-semibold text-primary hover:underline">{t('common.contact')}</Link>
      </p>
    </div>
  );
}
