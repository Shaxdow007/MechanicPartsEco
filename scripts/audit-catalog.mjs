import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const catalogPath = resolve('public/data/catalog.json');
const catalog = JSON.parse(readFileSync(catalogPath, 'utf8'));
const errors = [];
const warnings = [];

const requiredCollections = [
  'vehicle_brands',
  'vehicle_models',
  'vehicle_versions',
  'categories',
  'part_brands',
  'products',
];

for (const key of requiredCollections) {
  if (!Array.isArray(catalog[key])) errors.push(`Missing array: ${key}`);
}

function findDuplicates(items, field, label) {
  const seen = new Map();
  for (const item of items) {
    const value = item[field];
    if (seen.has(value)) errors.push(`Duplicate ${label} ${field} "${value}" (IDs ${seen.get(value)} and ${item.id})`);
    else seen.set(value, item.id);
  }
}

function checkAsset(assetPath, label) {
  if (!assetPath || typeof assetPath !== 'string') {
    errors.push(`${label}: missing asset path`);
    return;
  }
  const localPath = resolve('public', assetPath.replace(/^\//, ''));
  if (!existsSync(localPath)) errors.push(`${label}: file not found (${assetPath})`);
}

for (const [key, items] of Object.entries(catalog)) {
  if (!Array.isArray(items)) continue;
  findDuplicates(items, 'id', key);
  if (items.every((item) => 'slug' in item)) findDuplicates(items, 'slug', key);
}

const brandIds = new Set(catalog.vehicle_brands.map((item) => item.id));
const modelIds = new Set(catalog.vehicle_models.map((item) => item.id));
const versionIds = new Set(catalog.vehicle_versions.map((item) => item.id));
const categoryIds = new Set(catalog.categories.map((item) => item.id));
const partBrandIds = new Set(catalog.part_brands.map((item) => item.id));
const productIds = new Set(catalog.products.map((item) => item.id));

for (const brand of catalog.vehicle_brands) checkAsset(brand.logo, `Vehicle brand ${brand.name}`);
for (const brand of catalog.part_brands) checkAsset(brand.logo, `Part brand ${brand.name}`);

for (const model of catalog.vehicle_models) {
  if (!brandIds.has(model.brand_id)) errors.push(`Model ${model.id}: unknown brand_id ${model.brand_id}`);
  if (!Number.isInteger(model.year_from) || !Number.isInteger(model.year_to) || model.year_from > model.year_to) {
    errors.push(`Model ${model.id}: invalid year range ${model.year_from}-${model.year_to}`);
  }
  if (model.year_from === 0) warnings.push(`Model ${model.id} (${model.name}): start year is unknown (0)`);
}

for (const version of catalog.vehicle_versions) {
  if (!modelIds.has(version.model_id)) errors.push(`Version ${version.id}: unknown model_id ${version.model_id}`);
  if (!['diesel', 'essence', 'hybride', 'non renseigné'].includes(version.fuel)) {
    warnings.push(`Version ${version.id}: fuel "${version.fuel}" is outside the TypeScript union`);
  }
  if (version.kw === 0 || version.hp === 0) warnings.push(`Version ${version.id}: power is unknown (0 kW / 0 hp)`);
}

for (const category of catalog.categories) {
  if (category.parent_id !== null && !categoryIds.has(category.parent_id)) {
    errors.push(`Category ${category.id}: unknown parent_id ${category.parent_id}`);
  }
  if (category.image) checkAsset(category.image, `Category ${category.name}`);
}

for (const product of catalog.products) {
  const label = `Product ${product.id} (${product.ref || product.name})`;
  if (!partBrandIds.has(product.part_brand_id)) errors.push(`${label}: unknown part_brand_id ${product.part_brand_id}`);
  if (!categoryIds.has(product.category_id)) errors.push(`${label}: unknown category_id ${product.category_id}`);
  if (!Number.isFinite(product.price) || product.price <= 0) errors.push(`${label}: invalid price ${product.price}`);
  if (product.old_price !== null && (!Number.isFinite(product.old_price) || product.old_price <= product.price)) {
    errors.push(`${label}: old_price must be greater than price`);
  }
  if (!Number.isInteger(product.stock) || product.stock < 0) errors.push(`${label}: invalid stock ${product.stock}`);
  if (!Array.isArray(product.images) || product.images.length === 0) errors.push(`${label}: no product image`);
  else product.images.forEach((image, index) => checkAsset(image, `${label} image ${index + 1}`));
  if (!Array.isArray(product.fits_version_ids) || product.fits_version_ids.length === 0) {
    warnings.push(`${label}: no compatible versions`);
  } else {
    for (const id of product.fits_version_ids) if (!versionIds.has(id)) errors.push(`${label}: unknown fits_version_id ${id}`);
  }
  if (Array.isArray(product.fits_model_ids)) {
    for (const id of product.fits_model_ids) if (!modelIds.has(id)) errors.push(`${label}: unknown fits_model_id ${id}`);
  }
  if (Array.isArray(product.related_product_ids)) {
    for (const id of product.related_product_ids) {
      if (id === product.id) errors.push(`${label}: related_product_ids contains itself`);
      else if (!productIds.has(id)) errors.push(`${label}: unknown related_product_id ${id}`);
    }
  }
  if (typeof product.rating_avg !== 'number' || product.rating_avg < 0 || product.rating_avg > 5) {
    errors.push(`${label}: invalid rating_avg ${product.rating_avg}`);
  }
  if (!Number.isInteger(product.rating_count) || product.rating_count < 0) errors.push(`${label}: invalid rating_count`);
  if (product.price_is_estimate) warnings.push(`${label}: price is marked as estimated`);
  if (product.stock_is_assumed) warnings.push(`${label}: stock is marked as assumed`);
  if (product.vat_status === 'unknown' || product.vat_included === false) warnings.push(`${label}: VAT is not confirmed`);
  if (product.rating_is_demo) warnings.push(`${label}: rating is demo data`);
}

const refs = catalog.products.map((item) => item.ref);
if (new Set(refs).size !== refs.length) errors.push('Duplicate product references found');

console.log(`Catalog: ${catalog.products.length} products, ${catalog.vehicle_brands.length} vehicle brands`);
console.log(`Errors: ${errors.length}`);
for (const item of errors) console.log(`ERROR: ${item}`);
console.log(`Warnings: ${warnings.length}`);
for (const item of warnings) console.log(`WARN: ${item}`);

process.exitCode = errors.length > 0 ? 1 : 0;
