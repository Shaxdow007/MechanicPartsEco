import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { X, Car, Package, MessageCircle, Phone, Clock, Home } from 'lucide-react';
import { site } from '@/config/site';
import { useCategories } from '@/hooks/useCatalog';
import { cn } from '@/lib/cn';

export function CategoryDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const { data: categories } = useCategories();
  const location = useLocation();

  useEffect(() => {
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const topCategories = (categories ?? []).filter((c) => c.is_top);
  const subByParent = new Map<number, typeof categories>();
  for (const c of categories ?? []) {
    if (c.parent_id !== null) {
      const list = subByParent.get(c.parent_id) ?? [];
      list.push(c);
      subByParent.set(c.parent_id, list);
    }
  }

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 z-[60] bg-navy-900/50 backdrop-blur-sm transition-opacity duration-200',
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        )}
        onClick={onClose}
        aria-hidden
      />
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-[70] flex w-[85vw] max-w-sm flex-col bg-card shadow-lift transition-transform duration-300 rtl:right-0 rtl:left-auto',
          open ? 'translate-x-0' : '-translate-x-full rtl:translate-x-full'
        )}
        aria-label={t('common.category')}
        aria-hidden={!open}
      >
        <div className="flex items-center justify-between border-b border-line p-4">
          <span className="font-display text-lg font-bold text-ink">{site.SHOP_NAME}</span>
          <button
            onClick={onClose}
            aria-label={t('common.close')}
            className="rounded-lg p-2 text-muted hover:bg-navy-50 dark:hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-4">
          <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wide text-muted">
            {t('home.topCategories')}
          </p>
          <ul className="space-y-1">
            {topCategories.map((cat) => (
              <li key={cat.id}>
                <Link
                  to={`/pieces-auto/c/${cat.slug}`}
                  onClick={onClose}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-navy-50 dark:hover:bg-white/5"
                >
                  <Package className="h-4 w-4 text-volt-500" aria-hidden />
                  {cat.name}
                </Link>
                {subByParent.get(cat.id)?.length ? (
                  <ul className="ml-6 mt-1 space-y-0.5 border-l border-line pb-1 pl-3">
                    {subByParent.get(cat.id)!.map((sub) => (
                      <li key={sub.id}>
                        <Link
                          to={`/pieces-auto/c/${sub.slug}`}
                          onClick={onClose}
                          className="block rounded-lg px-2 py-1.5 text-sm text-muted transition-colors hover:text-ink"
                        >
                          {sub.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
        </nav>

        <div className="border-t border-line p-4 text-sm">
          <a
            href={`https://wa.me/${site.WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mb-2 flex items-center gap-2 text-wa-600 dark:text-wa-500"
          >
            <MessageCircle className="h-4 w-4" /> WhatsApp
          </a>
          <a href={`tel:${site.PHONE.replace(/\s/g, '')}`} className="mb-2 flex items-center gap-2 text-ink">
            <Phone className="h-4 w-4" /> {site.PHONE}
          </a>
          <p className="flex items-start gap-2 text-muted">
            <Clock className="mt-0.5 h-4 w-4 shrink-0" />
            {site.HOURS.map((h) => (
              <span key={h.days} className="block">
                {h.days} : {h.hours}
              </span>
            ))}
          </p>
        </div>
      </aside>
    </>
  );
}

export function DrawerLinkHome() {
  return (
    <Link to="/" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink">
      <Home className="h-4 w-4 text-volt-500" /> Accueil
    </Link>
  );
}

export function GarageLink() {
  return (
    <span className="flex items-center gap-2 text-muted">
      <Car className="h-4 w-4" />
    </span>
  );
}
