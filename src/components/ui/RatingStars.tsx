import { Star } from 'lucide-react';
import { cn } from '@/lib/cn';

export function RatingStars({
  avg,
  count,
  size = 14,
}: {
  avg: number;
  count?: number;
  size?: number;
}) {
  return (
    <span className="inline-flex items-center gap-1" aria-label={`${avg}/5`}>
      <span className="inline-flex">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            size={size}
            className={cn(
              i <= Math.round(avg) ? 'fill-signal-400 text-signal-400' : 'fill-none text-navy-200 dark:text-white/25'
            )}
          />
        ))}
      </span>
      {count !== undefined && <span className="text-xs text-muted tnum">({count})</span>}
    </span>
  );
}
