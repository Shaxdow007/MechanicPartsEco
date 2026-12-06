import { site } from '@/config/site';

export interface CartLine {
  id: number;
  name: string;
  brand: string;
  ref: string;
  oemRefs: string[];
  unitPrice: number;
  oldPrice: number | null;
  qty: number;
  stock: number;
}

export interface CartTotals {
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  itemsCount: number;
}

export function computeCartTotals(
  lines: Pick<CartLine, 'unitPrice' | 'oldPrice' | 'qty'>[],
  reception: 'livraison' | 'retrait'
): CartTotals {
  let subtotal = 0;
  let discount = 0;
  let itemsCount = 0;
  for (const line of lines) {
    subtotal += line.unitPrice * line.qty;
    if (line.oldPrice && line.oldPrice > line.unitPrice) {
      discount += (line.oldPrice - line.unitPrice) * line.qty;
    }
    itemsCount += line.qty;
  }
  let deliveryFee = 0;
  if (reception === 'livraison') {
    deliveryFee =
      subtotal >= site.FREE_DELIVERY_THRESHOLD || subtotal === 0 ? 0 : site.DELIVERY_FEE;
  }
  return {
    subtotal: round2(subtotal),
    discount: round2(discount),
    deliveryFee,
    total: round2(subtotal + deliveryFee),
    itemsCount,
  };
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
