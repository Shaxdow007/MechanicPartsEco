import type { Order } from '@/types';

const ORDERS_KEY = 'apm.orders';

export function loadOrders(): Order[] {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Order[]) : [];
  } catch {
    return [];
  }
}

export function saveOrder(order: Order): Order[] {
  const orders = [order, ...loadOrders()];
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  return orders;
}
