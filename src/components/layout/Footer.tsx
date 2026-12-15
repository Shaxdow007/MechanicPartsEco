import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MessageCircle, Phone, MapPin, Clock, Wrench } from 'lucide-react';
import { site } from '@/config/site';

export function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="mt-12 border-t border-navy-800 bg-navy-950 text-navy-200">
      <div className="page-shell grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:py-16">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-on-primary">
              <Wrench className="h-5 w-5" />
            </span>
            <span className="font-display text-lg font-bold text-white">{site.SHOP_NAME}</span>
          </div>
          <p className="text-sm leading-relaxed text-navy-200">{t('footer.about')}</p>
        </div>

        <div>
          <h3 className="mb-3 text-base font-semibold text-white">
            {t('footer.links')}
          </h3>
          <ul className="space-y-2 text-sm">
            <li><Link to="/" className="inline-flex min-h-11 items-center hover:text-signal-300">{t('common.home')}</Link></li>
            <li><Link to="/pieces-auto/c/freinage" className="inline-flex min-h-11 items-center hover:text-signal-300">{t('common.category')}</Link></li>
            <li><Link to="/mes-commandes" className="inline-flex min-h-11 items-center hover:text-signal-300">{t('common.myOrders')}</Link></li>
            <li><Link to="/contact" className="inline-flex min-h-11 items-center hover:text-signal-300">{t('common.contact')}</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-base font-semibold text-white">
            {t('common.contact')}
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <a href={`https://wa.me/${site.WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center gap-2 hover:text-wa-500">
                <MessageCircle className="h-4 w-4" /> WhatsApp
              </a>
            </li>
            <li>
              <a href={`tel:${site.PHONE.replace(/\s/g, '')}`} className="flex min-h-11 items-center gap-2 hover:text-signal-300">
                <Phone className="h-4 w-4" /> {site.PHONE}
              </a>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" /> {site.ADDRESS}
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-base font-semibold text-white">
            {t('common.hours')}
          </h3>
          <ul className="space-y-2 text-sm">
            {site.HOURS.map((h) => (
              <li key={h.days} className="flex items-start gap-2">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-navy-300" />
                <span>
                  {h.days}
                  <span className="block text-navy-300 tnum">{h.hours}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-5 text-center text-sm text-navy-400">
        © {new Date().getFullYear()} {site.SHOP_NAME}. {t('footer.rights')}
      </div>
    </footer>
  );
}
