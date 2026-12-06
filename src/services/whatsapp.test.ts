import { describe, it, expect } from 'vitest';
import { generateOrderNumber, buildOrderMessage, whatsappUrl } from './whatsapp';
import { computeCartTotals, type CartLine } from './cart-totals';
import type { OrderCustomer } from '@/types';

// site config values used by the builder
// WHATSAPP_NUMBER=212600000000, DELIVERY_FEE=35, FREE_DELIVERY_THRESHOLD=600

const customer: OrderCustomer = {
  fullName: 'Youssef Alami',
  phone: '0612345678',
  city: 'Casablanca',
  address: '12 Rue Atlas',
  reception: 'livraison',
  payment: 'livraison',
  vehicle: 'Renault Clio IV (2012 - 2019) - 1.5 dCi (66 kW / 90 CH)',
};

const lines: CartLine[] = [
  {
    id: 1,
    name: 'Filtre à huile',
    brand: 'WIX',
    ref: 'WL7408',
    oemRefs: ['8200768913'],
    unitPrice: 25.5,
    oldPrice: 30,
    qty: 2,
    stock: 12,
  },
  {
    id: 2,
    name: 'Kit de plaquettes de frein',
    brand: 'TRW',
    ref: 'GDB2400',
    oemRefs: [],
    unitPrice: 180,
    oldPrice: null,
    qty: 1,
    stock: 5,
  },
];

describe('generateOrderNumber', () => {
  it('matches CMD-YYMMDD-XXXX format', () => {
    const d = new Date(2026, 11, 2);
    const num = generateOrderNumber(d);
    expect(num).toMatch(/^CMD-261202-[A-Z0-9]{4}$/);
  });

  it('generates unique numbers', () => {
    const set = new Set(Array.from({ length: 50 }, () => generateOrderNumber()));
    expect(set.size).toBeGreaterThan(1);
  });
});

describe('buildOrderMessage', () => {
  const msg = buildOrderMessage('CMD-261202-A7K2', new Date(2026, 11, 2, 21, 35).toISOString(), customer, lines);

  it('contains the header and order number', () => {
    expect(msg).toContain('🛒 *NOUVELLE COMMANDE*');
    expect(msg).toContain('N° : CMD-261202-A7K2');
  });

  it('contains customer details', () => {
    expect(msg).toContain('Nom : Youssef Alami');
    expect(msg).toContain('Téléphone : 0612345678');
    expect(msg).toContain('Ville : Casablanca');
    expect(msg).toContain('Adresse : 12 Rue Atlas');
  });

  it('contains the vehicle', () => {
    expect(msg).toContain('Renault Clio IV (2012 - 2019) - 1.5 dCi (66 kW / 90 CH)');
  });

  it('contains article lines with ref, OEM, prices', () => {
    expect(msg).toContain('1) WIX - Filtre à huile');
    expect(msg).toContain('Réf : WL7408 | OEM : 8200768913');
    expect(msg).toContain('25,50 DH x 2 = 51,00 DH');
    expect(msg).toContain('2) TRW - Kit de plaquettes de frein');
    expect(msg).toContain('180,00 DH x 1 = 180,00 DH');
  });

  it('contains totals with discount', () => {
    expect(msg).toContain('Sous-total : 231,00 DH');
    expect(msg).toContain('Remise : -9,00 DH');
    expect(msg).toContain('Livraison : 35,00 DH');
    expect(msg).toContain('TOTAL TTC : 266,00 DH');
    expect(msg).toContain('TVA 20% incluse');
  });

  it('stays under 1800 characters', () => {
    expect(msg.length).toBeLessThan(1800);
  });

  it('marks pickup as free delivery and drops address', () => {
    const pickupMsg = buildOrderMessage('CMD-000000-TEST', new Date().toISOString(), {
      ...customer,
      reception: 'retrait',
      payment: 'magasin',
    }, lines);
    expect(pickupMsg).toContain('Livraison : Retrait en magasin');
    expect(pickupMsg).not.toContain('Adresse :');
    expect(pickupMsg).toContain('Paiement : en magasin');
  });

  it('shows gratuite delivery above threshold', () => {
    const bigLines: CartLine[] = [{ ...lines[0], unitPrice: 700, oldPrice: null }];
    const msg2 = buildOrderMessage('CMD-000000-BIG', new Date().toISOString(), customer, bigLines);
    expect(msg2).toContain('Livraison : Gratuite');
  });
});

describe('whatsappUrl', () => {
  it('encodes the message', () => {
    const url = whatsappUrl('hello world');
    expect(url).toMatch(/^https:\/\/wa\.me\/212600000000\?text=hello%20world$/);
  });
});

describe('computeCartTotals', () => {
  it('computes subtotal, discount, delivery and total', () => {
    const totals = computeCartTotals(
      [
        { unitPrice: 25.5, oldPrice: 30, qty: 2 },
        { unitPrice: 180, oldPrice: null, qty: 1 },
      ],
      'livraison'
    );
    expect(totals.subtotal).toBe(231);
    expect(totals.discount).toBe(9);
    expect(totals.deliveryFee).toBe(35);
    expect(totals.total).toBe(266);
  });

  it('gives free delivery above threshold', () => {
    const totals = computeCartTotals([{ unitPrice: 700, oldPrice: null, qty: 1 }], 'livraison');
    expect(totals.deliveryFee).toBe(0);
    expect(totals.total).toBe(700);
  });

  it('charges no delivery for store pickup', () => {
    const totals = computeCartTotals([{ unitPrice: 100, oldPrice: null, qty: 1 }], 'retrait');
    expect(totals.deliveryFee).toBe(0);
    expect(totals.total).toBe(100);
  });
});
