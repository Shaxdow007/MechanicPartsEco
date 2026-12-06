import { useState } from 'react';
import { cn } from '@/lib/cn';

/**
 * Brand logos are referenced as SVG files under /images. Until real logo
 * assets exist we render a neutral monogram tile that lights up in color
 * on hover, as specified in the design direction.
 */
export function BrandLogo({
  name,
  src,
  size = 'md',
  className,
}: {
  name: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const sizes = {
    sm: 'h-8 w-8 text-[10px]',
    md: 'h-12 w-12 text-xs',
    lg: 'h-16 w-16 text-sm',
  };

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name}
        loading="lazy"
        onError={() => setFailed(true)}
        className={cn(
          'rounded-xl object-contain grayscale opacity-70 transition-all duration-200 hover:grayscale-0 hover:opacity-100',
          sizes[size],
          className
        )}
      />
    );
  }

  const initials = name
    .split(/[\s-]+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center rounded-xl bg-navy-50 font-display font-bold text-navy-600 grayscale transition-all duration-200 hover:grayscale-0 dark:bg-white/10 dark:text-navy-100',
        sizes[size],
        className
      )}
      aria-hidden
    >
      {initials}
    </span>
  );
}

export function BrandTile({
  name,
  src,
  onClick,
}: {
  name: string;
  src?: string;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="group flex flex-col items-center justify-center gap-2 rounded-2xl bg-card border border-line p-3 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift active:scale-[0.97]"
    >
      <BrandLogo name={name} src={src} size="lg" />
      <span className="text-xs font-medium text-ink">{name}</span>
    </button>
  );
}
