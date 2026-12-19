export interface VehicleBrand {
  id: number;
  name: string;
  slug: string;
  logo: string;
}

export interface VehicleModel {
  id: number;
  brand_id: number;
  name: string;
  year_from: number;
  year_to: number;
}

export interface VehicleVersion {
  id: number;
  model_id: number;
  name: string;
  kw: number;
  hp: number;
  fuel: 'diesel' | 'essence' | 'hybride' | 'non renseigné';
  year_from: number;
  year_to: number;
}

export interface Category {
  id: number;
  parent_id: number | null;
  name: string;
  slug: string;
  image?: string;
  is_top?: boolean;
}

export interface PartBrand {
  id: number;
  name: string;
  slug: string;
  logo: string;
}

export interface ProductSpec {
  [key: string]: string;
}

export interface Product {
  id: number;
  slug: string;
  name: string;
  part_brand_id: number;
  ref: string;
  oem_refs: string[];
  category_id: number;
  price: number;
  old_price: number | null;
  vat_included: boolean;
  stock: number;
  images: string[];
  specs: ProductSpec;
  fits_version_ids: number[];
  fits_model_ids?: number[];
  rating_avg: number;
  rating_count: number;
  rating_is_demo?: boolean;
  price_is_estimate?: boolean;
  stock_is_assumed?: boolean;
  vat_status?: 'included' | 'excluded' | 'unknown';
  related_product_ids?: number[];
  is_featured: boolean;
  is_active: boolean;
}

export interface CatalogData {
  vehicle_brands: VehicleBrand[];
  vehicle_models: VehicleModel[];
  vehicle_versions: VehicleVersion[];
  categories: Category[];
  part_brands: PartBrand[];
  products: Product[];
}

export interface VehicleSelection {
  brandId: number;
  modelId: number;
  versionId: number;
}

export interface CartItem {
  id: number;
  qty: number;
}

export interface OrderCustomer {
  fullName: string;
  phone: string;
  city: string;
  address?: string;
  reception: 'livraison' | 'retrait';
  payment: 'livraison' | 'magasin';
  notes?: string;
  vehicle: string;
}

export interface OrderLine {
  productId: number;
  name: string;
  brand: string;
  ref: string;
  oemRefs: string[];
  unitPrice: number;
  oldPrice: number | null;
  qty: number;
  lineTotal: number;
  lineDiscount: number;
}

export interface Order {
  number: string;
  createdAt: string;
  customer: OrderCustomer;
  lines: OrderLine[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  message: string;
}

export type SortKey = 'price-asc' | 'price-desc' | 'discount' | 'brand' | 'relevance';

export interface ProductQueryParams {
  q?: string;
  versionId?: number;
  categorySlug?: string;
  partBrandId?: number;
  sort?: SortKey;
  page?: number;
  perPage?: number;
}

export interface PagedResponse<T> {
  data: T[];
  meta: { page: number; perPage: number; total: number };
}
