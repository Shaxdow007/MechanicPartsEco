import { useState } from 'react';
import { cn } from '@/lib/cn';

/** Renders the supplied brand artwork, with a monogram only as an error fallback. */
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
    sm: 'h-8 w-8 text-xs',
    md: 'h-12 w-12 text-xs',
    lg: 'h-16 w-16 text-sm',
  };

  if (src && !failed) {
    return (
      <img
        src={src}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className={cn(
          'shrink-0 rounded-xl border border-line bg-white object-contain p-1 shadow-sm transition-[border-color,box-shadow] duration-200 group-hover:border-primary/30',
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
        'flex shrink-0 items-center justify-center rounded-xl bg-surface-muted font-display font-bold text-muted transition-colors duration-200 group-hover:bg-primary-soft group-hover:text-primary',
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
      className="interactive-surface group flex min-h-32 flex-col items-center justify-center gap-2 rounded-2xl border border-line bg-card p-3 shadow-soft"
    >
      <BrandLogo name={name} src={src} size="lg" />
      <span className="text-sm font-semibold text-ink">{name}</span>
    </button>
  );
}
