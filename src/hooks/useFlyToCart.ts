import { useCallback } from 'react';

/**
 * Returns a function that briefly emphasizes the cart after an item is added.
 * The feedback is intentionally short and respects reduced-motion preferences.
 */
export function useFlyToCart() {
  return useCallback(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const target = document.getElementById('cart-anchor');
    if (!target) return;

    target.animate(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.12)' },
        { transform: 'scale(1)' },
      ],
      { duration: 250, easing: 'ease-out' }
    );
  }, []);
}
