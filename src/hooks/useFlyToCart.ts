import { useCallback } from 'react';

/**
 * Returns a function that animates a small dot from the source element
 * to the cart icon (element with id "cart-anchor"), mimicking a fly-to-cart
 * micro-interaction. Respects reduced motion by doing nothing.
 */
export function useFlyToCart() {
  return useCallback(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const target = document.getElementById('cart-anchor');
    if (!target) return;

    const targetRect = target.getBoundingClientRect();
    const dot = document.createElement('span');
    dot.setAttribute('aria-hidden', 'true');
    Object.assign(dot.style, {
      position: 'fixed',
      left: `${targetRect.left + targetRect.width / 2 - 40}px`,
      top: `${targetRect.top + window.scrollY + targetRect.height / 2}px`,
      width: '14px',
      height: '14px',
      borderRadius: '9999px',
      backgroundColor: '#DC2626',
      zIndex: '9999',
      pointerEvents: 'none',
      boxShadow: '0 2px 8px rgba(11,11,46,0.35)',
      transition: 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.6s ease',
    } satisfies Partial<CSSStyleDeclaration>);
    document.body.appendChild(dot);

    requestAnimationFrame(() => {
      const dx = targetRect.left + targetRect.width / 2 - (targetRect.left + targetRect.width / 2 - 40);
      const dy = targetRect.top + targetRect.height / 2 - (targetRect.top + window.scrollY + targetRect.height / 2);
      dot.style.transform = `translate(${dx}px, ${dy}px) scale(0.3)`;
      dot.style.opacity = '0';
    });

    setTimeout(() => dot.remove(), 700);
  }, []);
}
