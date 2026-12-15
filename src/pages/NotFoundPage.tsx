import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { Compass } from 'lucide-react';
import { Button } from '@/components/ui';

export default function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <div className="page-shell flex min-h-[60dvh] flex-col items-center justify-center gap-4 py-16 text-center">
      <Helmet><title>{`${t('notFound.title')} | Auto Hassani Pro`}</title></Helmet>
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-navy-900 text-signal-300 dark:bg-white/10">
        <Compass className="h-8 w-8" />
      </span>
      <p className="font-display text-5xl font-bold text-ink tnum">404</p>
      <h1 className="font-display text-xl font-bold text-ink">{t('notFound.title')}</h1>
      <p className="max-w-sm text-base text-muted">{t('notFound.desc')}</p>
      <Link to="/">
        <Button size="lg">{t('notFound.goHome')}</Button>
      </Link>
    </div>
  );
}
