import { cn } from '@/lib/cn';

export function SiteLogo({ className, priority = false }: { className?: string; priority?: boolean }) {
  return (
    <img
      src="/brand/auto-hassani-pro-logo.png"
      alt=""
      width={2170}
      height={725}
      decoding="async"
      loading={priority ? 'eager' : 'lazy'}
      className={cn('block h-auto object-contain', className)}
    />
  );
}
