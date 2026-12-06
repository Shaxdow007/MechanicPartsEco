import { site } from '@/config/site';
import { formatDateTime, formatPrice } from '@/services/format';
import { computeCartTotals, type CartLine } from '@/services/cart-totals';
import type { OrderCustomer } from '@/types';

const MAX_MESSAGE_LENGTH = 1800;

export function generateOrderNumber(date = new Date()): string {
  const yy = String(date.getFullYear()).slice(2);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `CMD-${yy}${mm}${dd}-${suffix}`;
}

function shortenName(name: string, max: number): string {
  return name.length > max ? `${name.slice(0, max - 1)}…` : name;
}

export function buildOrderMessage(
  orderNumber: string,
  createdAt: string,
  customer: OrderCustomer,
  lines: CartLine[]
): string {
  const totals = computeCartTotals(lines, customer.reception);

  const customerBlock = [
    '👤 *Client*',
    `Nom : ${customer.fullName}`,
    `Téléphone : ${customer.phone}`,
    `Ville : ${customer.city}`,
    customer.reception === 'livraison' ? `Adresse : ${customer.address ?? '-'}` : null,
  ].filter(Boolean) as string[];

  const linesBlock = lines.map((line, index) => {
    const oem = line.oemRefs.length ? ` | OEM : ${line.oemRefs.join(', ')}` : '';
    return [
      `${index + 1}) ${line.brand} - ${shortenName(line.name, 42)}`,
      `Réf : ${line.ref}${oem}`,
      `${formatPrice(line.unitPrice)} x ${line.qty} = ${formatPrice(line.unitPrice * line.qty)}`,
    ].join('\n');
  });

  const deliveryLabel =
    customer.reception === 'retrait'
      ? 'Retrait en magasin'
      : totals.deliveryFee === 0
        ? 'Gratuite'
        : formatPrice(totals.deliveryFee);

  const tail = [
    '------------------------',
    `Sous-total : ${formatPrice(totals.subtotal)}`,
    totals.discount > 0 ? `Remise : -${formatPrice(totals.discount)}` : null,
    `Livraison : ${deliveryLabel}`,
    `💰 *TOTAL TTC : ${formatPrice(totals.total)}* (TVA ${site.VAT_RATE}% incluse)`,
    `🚚 Réception : ${customer.reception === 'livraison' ? 'Livraison' : 'Retrait en magasin'}`,
    `💳 Paiement : ${customer.payment === 'livraison' ? 'à la livraison' : 'en magasin'}`,
    customer.notes ? `📝 Notes : ${customer.notes}` : null,
  ].filter(Boolean) as string[];

  const header = [
    '🛒 *NOUVELLE COMMANDE*',
    `🧾 N° : ${orderNumber}`,
    `🕒 Date : ${formatDateTime(createdAt)}`,
    ...customerBlock,
    '🚗 *Véhicule*',
    customer.vehicle,
    '📦 *Articles*',
  ];

  let message = [...header, ...linesBlock, ...tail].join('\n');

  // Shorten product names progressively if the message is too long
  if (message.length > MAX_MESSAGE_LENGTH) {
    const shortened = lines.map((line, index) => {
      const oem = line.oemRefs.length ? ` | OEM : ${line.oemRefs.join(', ')}` : '';
      return [
        `${index + 1}) ${line.brand} - ${shortenName(line.name, 24)}`,
        `Réf : ${line.ref}${oem}`,
        `${formatPrice(line.unitPrice)} x ${line.qty} = ${formatPrice(line.unitPrice * line.qty)}`,
      ].join('\n');
    });
    message = [...header, ...shortened, ...tail].join('\n');
  }

  return message;
}

export function whatsappUrl(message: string): string {
  return `https://wa.me/${site.WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function openWhatsApp(message: string): void {
  window.open(whatsappUrl(message), '_blank', 'noopener,noreferrer');
}
