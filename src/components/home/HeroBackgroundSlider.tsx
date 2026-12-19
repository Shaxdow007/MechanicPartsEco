import { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/cn';

const slides = [
  '/images/hero/workshop-car.jpg',
  '/images/hero/precision-parts.jpg',
  '/images/hero/parts-warehouse.jpg',
];

export function HeroBackgroundSlider() {
  const { t } = useTranslation();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setReduceMotion(media.matches);
    updatePreference();
    media.addEventListener('change', updatePreference);
    return () => media.removeEventListener('change', updatePreference);
  }, []);

  useEffect(() => {
    if (paused || reduceMotion) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [paused, reduceMotion]);

  return (
    <div className="pointer-events-none absolute inset-0">
      {slides.map((src, index) => (
        <img
          key={src}
          src={src}
          alt=""
          width="1672"
          height="937"
          loading={index === 0 ? 'eager' : 'lazy'}
          decoding="async"
          className={cn(
            'absolute inset-0 h-full w-full object-cover transition-opacity duration-700 motion-reduce:transition-none',
            active === index ? 'opacity-100' : 'opacity-0'
          )}
        />
      ))}
      <div className="absolute inset-0 bg-navy-950/75" />

      <div
        className="pointer-events-auto absolute inset-x-0 bottom-3 z-30 flex items-center justify-center gap-1"
        role="group"
        aria-label={t('common.slideshowControls')}
      >
        {slides.map((_, index) => (
          <button
            key={index}
            type="button"
            onClick={() => setActive(index)}
            className="flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-white"
            aria-label={t('common.showSlide', { count: index + 1 })}
            aria-current={active === index ? 'true' : undefined}
          >
            <span
              className={cn(
                'h-2 rounded-full bg-white/60 transition-[width,background-color] duration-200 motion-reduce:transition-none',
                active === index ? 'w-6 bg-white' : 'w-2'
              )}
            />
          </button>
        ))}
        <button
          type="button"
          onClick={() => setPaused((value) => !value)}
          className="ms-2 flex h-14 w-14 items-center justify-center rounded-full border border-white/40 bg-navy-950/70 text-white shadow-lift transition-[background-color,transform] hover:scale-105 hover:bg-navy-950 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-white active:scale-95"
          aria-label={paused ? t('common.playSlideshow') : t('common.pauseSlideshow')}
          aria-pressed={paused}
        >
          {paused ? <Play className="h-5 w-5" aria-hidden /> : <Pause className="h-5 w-5" aria-hidden />}
        </button>
      </div>
    </div>
  );
}
