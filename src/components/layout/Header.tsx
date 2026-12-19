import { useCallback, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { ShoppingCart, Menu, Moon, Sun, Globe } from 'lucide-react';
import { useCart } from '@/store';
import { useTheme } from '@/hooks/useTheme';
import { setLanguage, LANGUAGES } from '@/i18n';
import { site } from '@/config/site';
import { SearchBar } from './SearchBar';
import { CategoryDrawer } from './CategoryDrawer';
import { cn } from '@/lib/cn';
import { SiteLogo } from '@/components/ui/SiteLogo';

function LanguageMenu() {
  const { i18n, t } = useTranslation();
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={t('common.language')}
        aria-expanded={open}
        className="icon-button"
      >
        <Globe className="h-5 w-5" />
      </button>
      {open && (
        <motion.ul
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute end-0 top-full z-50 mt-1 w-36 overflow-hidden rounded-xl border border-line bg-card py-1 shadow-lift"
        >
          {LANGUAGES.map((l) => (
            <li key={l.code}>
              <button
                onClick={() => {
                  setLanguage(l.code);
                  setOpen(false);
                }}
                className={cn(
                  'flex min-h-11 w-full items-center px-4 py-2 text-start text-sm hover:bg-surface-muted',
                  i18n.language === l.code ? 'font-semibold text-primary' : 'text-ink'
                )}
              >
                {l.label}
              </button>
            </li>
          ))}
        </motion.ul>
      )}
    </div>
  );
}

export function Header() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const items = useCart((s) => s.items);
  const { dark, toggle } = useTheme();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  const count = items.reduce((sum, i) => sum + i.qty, 0);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-header/95 backdrop-blur-md">
      <div className="page-shell">
        <div className="flex min-h-16 items-center gap-2 md:min-h-15">
          <button
            ref={menuButtonRef}
            onClick={() => setDrawerOpen(true)}
            aria-label="Menu"
            aria-expanded={drawerOpen}
            aria-controls="category-drawer"
            className="icon-button text-ink"
          >
            <Menu className="h-5.5 w-5.5" />
          </button>

          <Link
            to="/"
            className="flex min-h-11 items-center rounded-lg"
            aria-label={`${site.SHOP_NAME} - ${t('common.home')}`}
          >
            <SiteLogo priority className="w-24 sm:w-40" />
          </Link>

          <div className="mx-auto hidden max-w-xl flex-1 px-4 md:block">
            <SearchBar />
          </div>

          <div className="ms-auto flex items-center gap-0.5 md:ms-0">
            <LanguageMenu />
            <button
              onClick={toggle}
              aria-label={t('common.darkMode')}
              className="icon-button"
            >
              {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button
              id="cart-anchor"
              onClick={() => navigate('/panier')}
              aria-label={`${t('cart.title')} (${count})`}
              className="icon-button relative text-ink"
            >
              <ShoppingCart className="h-5.5 w-5.5" />
              {count > 0 && (
                <motion.span
                  key={count}
                  variants={{ pop: { scale: [1, 1.45, 1] } }}
                  animate="pop"
                  transition={{ duration: 0.35 }}
                  className="absolute -end-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-bold leading-none text-on-primary tnum"
                >
                  {count > 99 ? '99+' : count}
                </motion.span>
              )}
            </button>
          </div>
        </div>

        <div className="pb-3 md:hidden">
          <SearchBar />
        </div>
      </div>

      <CategoryDrawer open={drawerOpen} onClose={closeDrawer} returnFocusRef={menuButtonRef} />
    </header>
  );
}
