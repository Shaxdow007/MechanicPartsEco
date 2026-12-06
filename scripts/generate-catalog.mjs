// One-off generator for public/data/catalog.json
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const brands = [
  { name: 'Dacia', models: [['Sandero', 2008, 2020], ['Logan', 2004, 2020], ['Duster', 2010, 2021]] },
  { name: 'Renault', models: [['Clio IV', 2012, 2019], ['Megane III', 2008, 2016], ['Kangoo II', 2008, 2021]] },
  { name: 'Peugeot', models: [['208', 2012, 2019], ['308', 2007, 2020], ['Partner', 2008, 2018]] },
  { name: 'Citroën', models: [['C3', 2009, 2016], ['C4', 2010, 2018], ['Berlingo', 2008, 2018]] },
  { name: 'Volkswagen', models: [['Golf 7', 2012, 2020], ['Polo', 2009, 2017], ['Caddy', 2010, 2020]] },
  { name: 'Skoda', models: [['Octavia III', 2013, 2020], ['Fabia III', 2014, 2021]] },
  { name: 'Seat', models: [['Ibiza', 2008, 2017], ['Leon', 2012, 2020]] },
  { name: 'Opel', models: [['Corsa D', 2006, 2014], ['Astra J', 2009, 2015]] },
  { name: 'Ford', models: [['Fiesta', 2008, 2017], ['Focus', 2011, 2018]] },
  { name: 'Hyundai', models: [['i10', 2013, 2019], ['i20', 2014, 2020], ['Tucson', 2015, 2020]] },
  { name: 'Toyota', models: [['Yaris', 2011, 2019], ['Corolla', 2013, 2019]] },
  { name: 'Mercedes', models: [['Classe A', 2012, 2018], ['Classe C', 2014, 2020]] },
];

const diesel = [
  { name: '1.5 dCi', kw: 66, hp: 90 },
  { name: '1.5 dCi', kw: 81, hp: 110 },
  { name: '1.6 HDi', kw: 68, hp: 92 },
  { name: '1.9 dCi', kw: 96, hp: 130 },
  { name: '2.0 HDi', kw: 100, hp: 136 },
  { name: '1.6 TDI', kw: 77, hp: 105 },
];
const petrol = [
  { name: '1.2 16V', kw: 55, hp: 75 },
  { name: '1.4 16V', kw: 73, hp: 100 },
  { name: '1.6 16V', kw: 78, hp: 106 },
  { name: '1.2 PureTech', kw: 60, hp: 82 },
  { name: '1.2 TSI', kw: 77, hp: 105 },
  { name: '1.4 TSI', kw: 92, hp: 125 },
  { name: '1.6 VVT', kw: 90, hp: 122 },
];

function mulberry32(a) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(42);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const slugify = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const vehicle_brands = [];
const vehicle_models = [];
const vehicle_versions = [];

let brandId = 1;
let modelId = 10;
let versionId = 100;

for (const b of brands) {
  const bid = brandId++;
  vehicle_brands.push({
    id: bid,
    name: b.name,
    slug: slugify(b.name),
    logo: `/images/brands/${slugify(b.name)}.svg`,
  });
  for (const [name, yf, yt] of b.models) {
    const mid = modelId++;
    vehicle_models.push({ id: mid, brand_id: bid, name, year_from: yf, year_to: yt });
    const nVersions = 2 + Math.floor(rand() * 2); // 2-3
    const used = new Set();
    for (let i = 0; i < nVersions; i++) {
      const fuel = rand() > 0.45 ? 'diesel' : 'essence';
      let v;
      do {
        v = pick(fuel === 'diesel' ? diesel : petrol);
      } while (used.has(v.name));
      used.add(v.name);
      vehicle_versions.push({
        id: versionId++,
        model_id: mid,
        name: v.name,
        kw: v.kw,
        hp: v.hp,
        fuel,
        year_from: yf,
        year_to: yt,
      });
    }
  }
}

const categories = [
  { id: 1, parent_id: null, name: 'Freinage', slug: 'freinage', image: '/images/cat/brakes.webp', is_top: true },
  { id: 11, parent_id: 1, name: 'Plaquettes de frein', slug: 'plaquettes-de-frein' },
  { id: 12, parent_id: 1, name: 'Disques de frein', slug: 'disques-de-frein' },
  { id: 2, parent_id: null, name: 'Filtres', slug: 'filtres', image: '/images/cat/filters.webp', is_top: true },
  { id: 21, parent_id: 2, name: "Filtre à huile", slug: 'filtre-a-huile' },
  { id: 22, parent_id: 2, name: "Filtre à air", slug: 'filtre-a-air' },
  { id: 23, parent_id: 2, name: "Filtre à carburant", slug: 'filtre-a-carburant' },
  { id: 24, parent_id: 2, name: "Filtre d'habitacle", slug: 'filtre-habitacle' },
  { id: 3, parent_id: null, name: 'Courroies', slug: 'courroies', image: '/images/cat/belts.webp', is_top: true },
  { id: 31, parent_id: 3, name: 'Kit de distribution', slug: 'kit-de-distribution' },
  { id: 32, parent_id: 3, name: "Courroie d'accessoires", slug: 'courroie-accessoires' },
  { id: 4, parent_id: null, name: 'Liquides / Lubrifiants', slug: 'liquides-lubrifiants', image: '/images/cat/oils.webp', is_top: true },
  { id: 41, parent_id: 4, name: 'Huile moteur', slug: 'huile-moteur' },
  { id: 42, parent_id: 4, name: 'Liquide de refroidissement', slug: 'liquide-refroidissement' },
  { id: 5, parent_id: null, name: 'Embrayage', slug: 'embrayage', image: '/images/cat/clutch.webp', is_top: true },
  { id: 51, parent_id: 5, name: "Kit d'embrayage", slug: 'kit-embrayage' },
  { id: 6, parent_id: null, name: 'Amortisseurs', slug: 'amortisseurs', image: '/images/cat/shocks.webp', is_top: true },
  { id: 61, parent_id: 6, name: 'Amortisseur avant', slug: 'amortisseur-avant' },
  { id: 62, parent_id: 6, name: 'Amortisseur arrière', slug: 'amortisseur-arriere' },
  { id: 7, parent_id: null, name: 'Éclairage', slug: 'eclairage', image: '/images/cat/lights.webp', is_top: true },
  { id: 71, parent_id: 7, name: 'Ampoules', slug: 'ampoules' },
  { id: 72, parent_id: 7, name: 'Phare avant', slug: 'phare-avant' },
  { id: 8, parent_id: null, name: 'Batterie', slug: 'batterie', image: '/images/cat/battery.webp', is_top: true },
  { id: 81, parent_id: 8, name: 'Batterie 12V', slug: 'batterie-12v' },
];

const part_brands = ['Bosch', 'Valeo', 'LUK', 'ATE', 'Bilstein', 'WIX', 'TRW', 'Ferodo', 'Mann-Filter', 'Hella'].map(
  (name, i) => ({ id: i + 1, name, slug: slugify(name), logo: `/images/parts/${slugify(name)}.svg` })
);

const leafCats = categories.filter((c) => c.parent_id !== null);
const productNames = {
  11: 'Kit de plaquettes de frein',
  12: 'Disque de frein',
  21: "Filtre à huile",
  22: "Filtre à air",
  23: "Filtre à carburant",
  24: "Filtre d'habitacle",
  31: 'Kit de distribution',
  32: "Courroie d'accessoires",
  41: 'Huile moteur 5W-40 5L',
  42: 'Liquide de refroidissement -20°C 5L',
  51: "Kit d'embrayage",
  61: 'Amortisseur avant',
  62: 'Amortisseur arrière',
  71: 'Ampoule H7 12V',
  72: 'Phare avant gauche',
  81: 'Batterie 12V 70Ah',
};
const priceRange = {
  11: [180, 650], 12: [220, 700], 21: [45, 120], 22: [70, 180], 23: [90, 220],
  24: [60, 160], 31: [450, 1400], 32: [120, 350], 41: [220, 480], 42: [90, 180],
  51: [900, 2400], 61: [350, 950], 62: [300, 850], 71: [35, 90], 72: [550, 1600], 81: [550, 1100],
};
const specPools = {
  21: { Hauteur: ['98 mm', '71 mm', '55 mm'], Diamètre: ['76 mm', '93 mm', '68 mm'] },
  22: { Longueur: ['245 mm', '310 mm'], Largeur: ['185 mm', '215 mm'] },
  11: { 'Épaisseur': ['17 mm', '19 mm'], 'Système de freinage': ['Lucas', 'Bosch'] },
  12: { Diamètre: ['280 mm', '256 mm'], 'Nombre de trous': ['4', '5'] },
  81: { Capacité: ['70 Ah', '60 Ah'], 'Courant de démarrage': ['640 A', '540 A'] },
  41: { Viscosité: ['5W-40', '10W-40'], Contenance: ['5 L', '4 L'] },
};

const products = [];
let productId = 1;
let refCounter = 1000;

// 40 products: distribute across leaf categories
const perCategory = Math.floor(40 / leafCats.length);
let outOfStock = 0;
for (const cat of leafCats) {
  const n = perCategory + (rand() > 0.5 ? 1 : 0);
  for (let i = 0; i < n && products.length < 40; i++) {
    const pb = pick(part_brands);
    const base = priceRange[cat.id];
    const price = Math.round((base[0] + rand() * (base[1] - base[0])) * 2) / 2;
    const hasOld = rand() > 0.55;
    const old_price = hasOld ? Math.round(price * (1.1 + rand() * 0.3) * 2) / 2 : null;
    const fits = [];
    const nFits = 3 + Math.floor(rand() * 5);
    for (let j = 0; j < nFits; j++) {
      const v = pick(vehicle_versions);
      if (!fits.includes(v.id)) fits.push(v.id);
    }
    let stock;
    if (outOfStock < 5 && rand() > 0.85) {
      stock = 0;
      outOfStock++;
    } else {
      stock = 3 + Math.floor(rand() * 25);
    }
    const ref = `${pb.name.slice(0, 3).toUpperCase()}${refCounter++}`;
    const name = productNames[cat.id];
    const slug = `${pb.slug}-${slugify(name)}-${ref.toLowerCase()}`;
    const specs = {};
    const pool = specPools[cat.id];
    if (pool) for (const [k, opts] of Object.entries(pool)) specs[k] = pick(opts);
    products.push({
      id: productId++,
      slug,
      name,
      part_brand_id: pb.id,
      ref,
      oem_refs: [String(8000000000 + Math.floor(rand() * 99999999))],
      category_id: cat.id,
      price,
      old_price,
      vat_included: true,
      stock,
      images: [`/images/products/${slug}.webp`],
      specs,
      fits_version_ids: fits,
      rating_avg: Math.round((3.2 + rand() * 1.8) * 2) / 2,
      rating_count: 3 + Math.floor(rand() * 40),
      is_featured: rand() > 0.75,
      is_active: true,
    });
  }
}

const data = {
  vehicle_brands,
  vehicle_models,
  vehicle_versions,
  categories,
  part_brands,
  products,
};

const out = resolve('public/data/catalog.json');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(data, null, 2));
console.log(`brands=${vehicle_brands.length} models=${vehicle_models.length} versions=${vehicle_versions.length} products=${products.length} outOfStock=${outOfStock}`);
