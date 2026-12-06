import { site } from '@/config/site';
import type {
  CatalogData,
  Category,
  PagedResponse,
  PartBrand,
  Product,
  ProductQueryParams,
  VehicleBrand,
  VehicleModel,
  VehicleVersion,
} from '@/types';

let cache: CatalogData | null = null;

async function loadCatalog(): Promise<CatalogData> {
  if (cache) return cache;
  const res = await fetch('/data/catalog.json');
  if (!res.ok) throw new Error('Impossible de charger le catalogue');
  cache = (await res.json()) as CatalogData;
  return cache;
}

async function apiFetch<T>(path: string, params?: Record<string, string | number | undefined>): Promise<T> {
  const url = new URL(`${site.API_BASE_URL}${path}`);
  for (const [k, v] of Object.entries(params ?? {})) {
    if (v !== undefined && v !== '') url.searchParams.set(k, String(v));
  }
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return (await res.json()) as T;
}

function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function discountPercent(p: Product): number {
  if (!p.old_price || p.old_price <= p.price) return 0;
  return Math.round(((p.old_price - p.price) / p.old_price) * 100);
}

function sortProducts(products: Product[], sort: ProductQueryParams['sort']): Product[] {
  const list = [...products];
  switch (sort) {
    case 'price-asc':
      return list.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return list.sort((a, b) => b.price - a.price);
    case 'discount':
      return list.sort((a, b) => discountPercent(b) - discountPercent(a));
    case 'brand':
      return list.sort((a, b) => a.ref.localeCompare(b.ref));
    default:
      return list.sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0) || a.id - b.id);
  }
}

function filterLocalProducts(products: Product[], params: ProductQueryParams, all: CatalogData): Product[] {
  let list = products.filter((p) => p.is_active);
  if (params.versionId !== undefined) {
    list = list.filter((p) => p.fits_version_ids.includes(params.versionId!));
  }
  if (params.partBrandId !== undefined) {
    list = list.filter((p) => p.part_brand_id === params.partBrandId);
  }
  if (params.categorySlug) {
    const cat = all.categories.find((c) => c.slug === params.categorySlug);
    if (cat) {
      const catIds = [cat.id, ...all.categories.filter((c) => c.parent_id === cat.id).map((c) => c.id)];
      list = list.filter((p) => catIds.includes(p.category_id));
    } else {
      return [];
    }
  }
  if (params.q) {
    const q = normalize(params.q.trim());
    const partBrandById = new Map(all.part_brands.map((b) => [b.id, b]));
    list = list.filter((p) => {
      const brand = partBrandById.get(p.part_brand_id);
      return (
        normalize(p.name).includes(q) ||
        normalize(p.ref).includes(q) ||
        (brand ? normalize(brand.name).includes(q) : false) ||
        p.oem_refs.some((o) => normalize(o).includes(q))
      );
    });
  }
  return sortProducts(list, params.sort);
}

function paginate<T>(list: T[], page = 1, perPage = 12): PagedResponse<T> {
  const start = (page - 1) * perPage;
  return {
    data: list.slice(start, start + perPage),
    meta: { page, perPage, total: list.length },
  };
}

export const api = {
  async getVehicleBrands(): Promise<VehicleBrand[]> {
    if (site.USE_API) {
      const res = await apiFetch<{ data: VehicleBrand[] }>('/vehicle-brands');
      return res.data;
    }
    const data = await loadCatalog();
    return data.vehicle_brands;
  },

  async getModels(brandId: number): Promise<VehicleModel[]> {
    if (site.USE_API) {
      const res = await apiFetch<{ data: VehicleModel[] }>('/vehicle-models', { brand_id: brandId });
      return res.data;
    }
    const data = await loadCatalog();
    return data.vehicle_models.filter((m) => m.brand_id === brandId);
  },

  async getVersions(modelId: number): Promise<VehicleVersion[]> {
    if (site.USE_API) {
      const res = await apiFetch<{ data: VehicleVersion[] }>('/vehicle-versions', { model_id: modelId });
      return res.data;
    }
    const data = await loadCatalog();
    return data.vehicle_versions.filter((v) => v.model_id === modelId);
  },

  async getVersionsFromCatalog(): Promise<VehicleVersion[]> {
    if (site.USE_API) {
      const res = await apiFetch<{ data: VehicleVersion[] }>('/vehicle-versions');
      return res.data;
    }
    const data = await loadCatalog();
    return data.vehicle_versions;
  },

  async getCategories(): Promise<Category[]> {
    if (site.USE_API) {
      const res = await apiFetch<{ data: Category[] }>('/categories');
      return res.data;
    }
    const data = await loadCatalog();
    return data.categories;
  },

  async getPartBrands(): Promise<PartBrand[]> {
    if (site.USE_API) {
      const res = await apiFetch<{ data: PartBrand[] }>('/part-brands');
      return res.data;
    }
    const data = await loadCatalog();
    return data.part_brands;
  },

  async getProducts(params: ProductQueryParams = {}): Promise<PagedResponse<Product>> {
    const perPage = params.perPage ?? 12;
    const page = params.page ?? 1;
    if (site.USE_API) {
      return apiFetch<PagedResponse<Product>>('/products', {
        q: params.q,
        version_id: params.versionId,
        category: params.categorySlug,
        part_brand_id: params.partBrandId,
        sort: params.sort,
        page,
        per_page: perPage,
      });
    }
    const data = await loadCatalog();
    const filtered = filterLocalProducts(data.products, params, data);
    return paginate(filtered, page, perPage);
  },

  async getProduct(slug: string): Promise<Product | null> {
    if (site.USE_API) {
      const res = await apiFetch<{ data: Product | null }>(`/products/${encodeURIComponent(slug)}`);
      return res.data;
    }
    const data = await loadCatalog();
    return data.products.find((p) => p.slug === slug && p.is_active) ?? null;
  },

  async getProductsByIds(ids: number[]): Promise<Product[]> {
    if (ids.length === 0) return [];
    if (site.USE_API) {
      const res = await apiFetch<{ data: Product[] }>('/products', { ids: ids.join(',') });
      return res.data;
    }
    const data = await loadCatalog();
    const idSet = new Set(ids);
    return data.products.filter((p) => idSet.has(p.id));
  },
};
