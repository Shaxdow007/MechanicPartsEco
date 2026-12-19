import { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { site } from '@/config/site';
import { cn } from '@/lib/cn';

export function FloatingWhatsApp() {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let frame = 0;
    const updateVisibility = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        setVisible(window.scrollY >= 100);
      });
    };

    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    window.addEventListener('resize', updateVisibility);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', updateVisibility);
      window.removeEventListener('resize', updateVisibility);
    };
  }, []);

  return (
    <a
      href={`https://wa.me/${site.WHATSAPP_NUMBER}`}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'fixed bottom-20 end-4 z-[70] inline-flex h-14 min-w-14 items-center justify-center gap-2 rounded-full bg-wa-500 px-4 text-sm font-bold text-white shadow-lift transition-[opacity,transform,background-color] duration-200 hover:scale-105 hover:bg-wa-600 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring active:scale-95 md:bottom-6 md:end-6',
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
      )}
      aria-label={t('common.whatsappContact')}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
    >
      <MessageCircle className="h-6 w-6" aria-hidden />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
