# Auto Hassani Pro

A mobile-first e-commerce storefront for a Moroccan auto-parts shop. Customers pick their vehicle, browse compatible parts, add them to a cart, and send the full order to the shop owner on WhatsApp. No backend: all data comes from a local JSON file, and the data layer is designed so a future Laravel REST API is a one-line switch.

## Stack

- React 19 + Vite + TypeScript (strict)
- React Router (lazy-loaded routes), TanStack Query, Zustand (persisted cart, garage, orders)
- Tailwind CSS v4, Motion (respects `prefers-reduced-motion`), lucide-react
- react-hook-form + zod, react-helmet-async (SEO + JSON-LD Product schema)
- i18next: French (default), Arabic (RTL), English
- Vitest unit tests for the WhatsApp message builder and cart totals

## Run

```bash
npm install
npm run dev        # development server
npm run build      # production build
npm test           # Vitest unit tests
npm run typecheck  # strict TypeScript check
```

## Where things live

```
public/data/catalog.json   <- ALL catalog data (edit this)
src/config/site.ts         <- shop settings (WhatsApp number, fees, VAT…)
src/services/api.ts        <- the ONLY file that knows the data source
src/services/whatsapp.ts   <- order message builder + wa.me link
src/i18n/*.json            <- all UI text (fr / ar / en)
```

## Editing the catalog

`public/data/catalog.json` holds five collections:

- `vehicle_brands` — car makes (id, name, slug, logo)
- `vehicle_models` — models linked to a brand (`brand_id`, `year_from`, `year_to`)
- `vehicle_versions` — engines linked to a model (`model_id`, `name`, `kw`, `hp`, `fuel`, years)
- `categories` — top-level categories (`is_top: true`) and sub-categories (`parent_id`)
- `part_brands` — parts manufacturers (Bosch, Valeo, …)
- `products` — the parts. Key fields:
  - `price` / `old_price` — the discount % is **computed**, never stored
  - `stock: 0` marks a product out of stock (button disabled, no add-to-cart anywhere)
  - `fits_version_ids` — which engine versions the part fits
  - `oem_refs` — OEM reference numbers shown on the product page and in the order message

Regenerate sample data with `node scripts/generate-catalog.mjs` (12 brands, 30 models, 73 versions, 8 categories, 10 part brands, 40 products of which 5 are out of stock).

## Changing shop settings

Edit `src/config/site.ts`:

| Setting | Purpose |
|---|---|
| `WHATSAPP_NUMBER` | Order destination, international format, no `+` (e.g. `212600000000`) |
| `DELIVERY_FEE` | Delivery fee in DH (waived for store pickup) |
| `FREE_DELIVERY_THRESHOLD` | Subtotal above which delivery is free |
| `VAT_RATE` | Shown in the "TVA X% incluse" texts |
| `CURRENCY` | Price suffix ("DH") |
| `SHOP_NAME`, `PHONE`, `ADDRESS`, `HOURS` | Footer / contact page info |

No restart needed — these are plain constants imported where used.

## The WhatsApp order message

Built at send time from live catalog data (never stored prices) in `src/services/whatsapp.ts`. Order numbers use the format `CMD-YYMMDD-XXXX`. The message contains: order number, date, client details, vehicle, numbered article lines (ref, OEM, unit price × qty = line total), subtotal, discount, delivery, grand total with VAT note, reception mode, payment mode, and optional notes. It stays under ~1800 characters (long product names are shortened while refs and prices are kept).

The confirmation dialog before sending includes a **"Copier le message"** button as a fallback if WhatsApp does not open.

## Switching to the Laravel API

All reads go through `src/services/api.ts`, which exposes:

```
getVehicleBrands()
getModels(brandId)
getVersions(modelId)
getCategories()
getPartBrands()
getProducts(params)      // params: q, versionId, categorySlug, partBrandId, sort, page, perPage
getProduct(slug)
getProductsByIds(ids)
```

1. In `src/config/site.ts` set `USE_API: true` and `API_BASE_URL: 'https://…/api'`.
2. Implement these endpoints (all return the same shape):

| Endpoint | Response |
|---|---|
| `GET /vehicle-brands` | `{ data: VehicleBrand[] }` |
| `GET /vehicle-models?brand_id=` | `{ data: VehicleModel[] }` |
| `GET /vehicle-versions?model_id=` | `{ data: VehicleVersion[] }` |
| `GET /categories` | `{ data: Category[] }` |
| `GET /part-brands` | `{ data: PartBrand[] }` |
| `GET /products?q=&version_id=&category=&part_brand_id=&sort=&page=&per_page=` | `{ data: Product[], meta: { page, perPage, total } }` |
| `GET /products/:slug` | `{ data: Product }` |
| `GET /products?ids=1,2,3` | `{ data: Product[] }` |

With `USE_API: false` the same functions filter, search, sort and paginate the local JSON in code. Components only talk to TanStack Query hooks built on `api.ts`, so nothing else changes.
