import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { MessageCircle, Phone, MapPin, Clock } from 'lucide-react';
import { site } from '@/config/site';

export default function ContactPage() {
  const { t } = useTranslation();
  return (
    <div className="page-shell max-w-2xl py-10 sm:py-14">
      <Helmet>
        <title>{`${t('contact.title')} | ${site.SHOP_NAME}`}</title>
        <meta name="description" content={t('contact.subtitle')} />
      </Helmet>

      <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">{t('contact.title')}</h1>
      <p className="mt-2 text-base text-muted">{t('contact.subtitle')}</p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <a
          href={`https://wa.me/${site.WHATSAPP_NUMBER}`}
          target="_blank"
          rel="noopener noreferrer"
          className="interactive-surface flex min-h-24 items-center gap-3 rounded-2xl border border-line bg-wa-500/5 p-4 shadow-soft"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-wa-500 text-white">
            <MessageCircle className="h-5 w-5" />
          </span>
          <span>
            <span className="block text-base font-semibold text-ink">WhatsApp</span>
            <span className="block text-sm text-muted">{t('contact.whatsapp')}</span>
          </span>
        </a>

        <a
          href={`tel:${site.PHONE.replace(/\s/g, '')}`}
          className="interactive-surface flex min-h-24 items-center gap-3 rounded-2xl border border-line bg-card p-4 shadow-soft"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 text-white">
            <Phone className="h-5 w-5" />
          </span>
          <span>
            <span className="block text-base font-semibold text-ink">{site.PHONE}</span>
            <span className="block text-sm text-muted">{t('contact.call')}</span>
          </span>
        </a>

        <div className="flex items-start gap-3 rounded-2xl border border-line bg-card p-4 shadow-soft sm:col-span-2">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-on-primary">
            <MapPin className="h-5 w-5" />
          </span>
          <span>
            <span className="block text-sm font-semibold text-ink">{t('contact.address')}</span>
            <span className="block text-sm text-muted">{site.ADDRESS}</span>
          </span>
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-line bg-card p-4 shadow-soft sm:col-span-2">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-100 text-navy-800 dark:bg-navy-800 dark:text-navy-100">
            <Clock className="h-5 w-5" />
          </span>
          <span className="flex-1">
            <span className="block text-sm font-semibold text-ink">{t('contact.hours')}</span>
            <span className="mt-1 block space-y-0.5">
              {site.HOURS.map((h) => (
                <span key={h.days} className="flex justify-between text-sm text-muted">
                  <span>{h.days}</span>
                  <span className="tnum">{h.hours}</span>
                </span>
              ))}
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
