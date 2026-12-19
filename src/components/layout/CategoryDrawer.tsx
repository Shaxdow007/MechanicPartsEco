import { useEffect, useId, useRef, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { X, Package, MessageCircle, Phone, Clock, Home } from 'lucide-react';
import { site } from '@/config/site';
import { useCategories } from '@/hooks/useCatalog';
import { SiteLogo } from '@/components/ui/SiteLogo';

export function CategoryDrawer({
  open,
  onClose,
  returnFocusRef,
}: {
  open: boolean;
  onClose: () => void;
  returnFocusRef: RefObject<HTMLButtonElement | null>;
}) {
  const { t } = useTranslation();
  const { data: categories } = useCategories();
  const location = useLocation();
  const titleId = useId();
  const drawerRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;
    const returnFocusElement = returnFocusRef.current;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) document.body.style.paddingRight = `${scrollbarWidth}px`;
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;

      const focusable = Array.from(
        drawerRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        ) ?? []
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
      returnFocusElement?.focus();
    };
  }, [open, onClose, returnFocusRef]);

  if (!open) return null;

  const topCategories = (categories ?? []).filter((c) => c.is_top);
  const subByParent = new Map<number, typeof categories>();
  for (const c of categories ?? []) {
    if (c.parent_id !== null) {
      const list = subByParent.get(c.parent_id) ?? [];
      list.push(c);
      subByParent.set(c.parent_id, list);
    }
  }

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-[100] bg-navy-950/65 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />
      <aside
        ref={drawerRef}
        id="category-drawer"
        className="safe-bottom fixed inset-y-0 left-0 z-[110] flex h-dvh w-[min(90vw,24rem)] flex-col overflow-hidden border-e border-line bg-card shadow-lift rtl:right-0 rtl:left-auto"
        aria-labelledby={titleId}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex min-h-16 shrink-0 items-center justify-between gap-4 border-b border-line px-4 py-2">
          <span id={titleId} className="sr-only">{site.SHOP_NAME} — {t('common.category')}</span>
          <Link to="/" onClick={onClose} aria-label={site.SHOP_NAME} className="inline-flex min-h-11 items-center rounded-lg">
            <SiteLogo className="w-44 max-w-full" />
          </Link>
          <button
            ref={closeButtonRef}
            onClick={onClose}
            aria-label={t('common.close')}
            className="icon-button shrink-0"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        <nav className="min-h-0 flex-1 overscroll-contain overflow-y-auto p-4" aria-label={t('common.category')}>
          <Link
            to="/"
            onClick={onClose}
            className="mb-3 flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-base font-semibold text-ink transition-colors hover:bg-surface-muted"
          >
            <Home className="h-5 w-5 text-primary" aria-hidden />
            {t('common.home')}
          </Link>
          <p className="mb-3 px-2 text-sm font-semibold text-muted">
            {t('home.topCategories')}
          </p>
          <ul className="space-y-1">
            {topCategories.map((cat) => (
              <li key={cat.id}>
                <Link
                  to={`/pieces-auto/c/${cat.slug}`}
                  onClick={onClose}
                  className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-base font-medium text-ink transition-colors hover:bg-surface-muted"
                >
                  <Package className="h-4 w-4 text-primary" aria-hidden />
                  {cat.name}
                </Link>
                {subByParent.get(cat.id)?.length ? (
                  <ul className="ml-6 mt-1 space-y-0.5 border-l border-line pb-1 pl-3">
                    {subByParent.get(cat.id)!.map((sub) => (
                      <li key={sub.id}>
                        <Link
                          to={`/pieces-auto/c/${sub.slug}`}
                          onClick={onClose}
                          className="flex min-h-11 items-center rounded-lg px-2 py-1.5 text-sm text-muted transition-colors hover:bg-surface-muted hover:text-ink"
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

        <div className="shrink-0 border-t border-line bg-surface-muted/45 p-4 text-sm">
          <a
            href={`https://wa.me/${site.WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mb-1 flex min-h-11 items-center gap-2 rounded-lg px-2 text-wa-600 hover:bg-surface-muted dark:text-wa-500"
          >
            <MessageCircle className="h-4 w-4" /> WhatsApp
          </a>
          <a href={`tel:${site.PHONE.replace(/\s/g, '')}`} className="mb-1 flex min-h-11 items-center gap-2 rounded-lg px-2 text-ink hover:bg-surface-muted">
            <Phone className="h-4 w-4" /> {site.PHONE}
          </a>
          <div className="flex items-start gap-2 px-2 pt-2 text-muted">
            <Clock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <div className="min-w-0 flex-1 space-y-1">
              {site.HOURS.map((h) => (
                <p key={h.days} className="flex justify-between gap-3">
                  <span>{h.days}</span>
                  <span className="shrink-0 tnum">{h.hours}</span>
                </p>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </>,
    document.body
  );
}
