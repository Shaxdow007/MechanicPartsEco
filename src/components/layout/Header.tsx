import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { ShoppingCart, Menu, Moon, Sun, Globe, Wrench } from 'lucide-react';
import { useCart } from '@/store';
import { useTheme } from '@/hooks/useTheme';
import { setLanguage, LANGUAGES } from '@/i18n';
import { site } from '@/config/site';
import { SearchBar } from './SearchBar';
import { CategoryDrawer } from './CategoryDrawer';
import { cn } from '@/lib/cn';

function LanguageMenu() {
  const { i18n, t } = useTranslation();
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={t('common.language')}
        aria-expanded={open}
        className="flex h-10 w-10 items-center justify-center rounded-xl text-muted transition-colors hover:bg-navy-50 dark:hover:bg-white/10"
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
                  'block w-full px-4 py-2 text-start text-sm hover:bg-navy-50 dark:hover:bg-white/5',
                  i18n.language === l.code ? 'font-semibold text-volt-600' : 'text-ink'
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
  const count = items.reduce((sum, i) => sum + i.qty, 0);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-header/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex h-14 items-center gap-2">
          <button
            onClick={() => setDrawerOpen(true)}
            aria-label="Menu"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-ink transition-colors hover:bg-navy-50 dark:hover:bg-white/10"
          >
            <Menu className="h-5.5 w-5.5" />
          </button>

          <Link
            to="/"
            className="flex items-center gap-2"
            aria-label={`${site.SHOP_NAME} - ${t('common.home')}`}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-900 text-white dark:bg-white dark:text-navy-900">
              <Wrench className="h-5 w-5" />
            </span>
            <span className="hidden font-display text-lg font-bold tracking-tight text-ink sm:block">
              {site.SHOP_NAME}
            </span>
          </Link>

          <div className="mx-auto hidden max-w-xl flex-1 px-4 md:block">
            <SearchBar />
          </div>

          <div className="ms-auto flex items-center gap-0.5 md:ms-0">
            <LanguageMenu />
            <button
              onClick={toggle}
              aria-label={t('common.darkMode')}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-muted transition-colors hover:bg-navy-50 dark:hover:bg-white/10"
            >
              {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button
              id="cart-anchor"
              onClick={() => navigate('/panier')}
              aria-label={`${t('cart.title')} (${count})`}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl text-ink transition-colors hover:bg-navy-50 dark:hover:bg-white/10"
            >
              <ShoppingCart className="h-5.5 w-5.5" />
              {count > 0 && (
                <motion.span
                  key={count}
                  variants={{ pop: { scale: [1, 1.45, 1] } }}
                  animate="pop"
                  transition={{ duration: 0.35 }}
                  className="absolute -end-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-signal-400 px-1 text-[10px] font-bold text-navy-900 tnum"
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

      <CategoryDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </header>
  );
}
