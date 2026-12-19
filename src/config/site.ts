export const site = {
  USE_API: false,
  API_BASE_URL: 'https://api.example.com/api',
  SHOP_NAME: 'Auto Hassani Pro',
  SHOP_TAGLINE: 'Pièces auto au juste prix',
  WHATSAPP_NUMBER: '212668694176',
  PHONE: '+212668694176',
  EMAIL: 'contact@autopartsmaroc.ma',
  ADDRESS: 'Chrifia, Marrakech',
  CITY: 'Marrakech',
  CURRENCY: 'DH',
  VAT_RATE: 20,
  DELIVERY_FEE: 35,
  FREE_DELIVERY_THRESHOLD: 600,
  HOURS: [
    { days: 'Lundi - Vendredi', hours: '08:30 - 19:00' },
    { days: 'Samedi', hours: '08:30 - 13:00' },
    { days: 'Dimanche', hours: 'Fermé' },
  ],
} as const;

export type SiteConfig = typeof site;
