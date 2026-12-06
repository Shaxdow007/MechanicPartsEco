import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import type { ProductQueryParams } from '@/types';

export const keys = {
  vehicleBrands: ['vehicle-brands'] as const,
  models: (brandId: number) => ['vehicle-models', brandId] as const,
  versions: (modelId: number) => ['vehicle-versions', modelId] as const,
  categories: ['categories'] as const,
  partBrands: ['part-brands'] as const,
  products: (params: ProductQueryParams) => ['products', params] as const,
  product: (slug: string) => ['product', slug] as const,
  productsByIds: (ids: number[]) => ['products-by-ids', ids] as const,
};

export function useVehicleBrands() {
  return useQuery({ queryKey: keys.vehicleBrands, queryFn: () => api.getVehicleBrands() });
}

export function useModels(brandId: number | null) {
  return useQuery({
    queryKey: keys.models(brandId ?? 0),
    queryFn: () => api.getModels(brandId!),
    enabled: brandId !== null,
  });
}

export function useVersions(modelId: number | null) {
  return useQuery({
    queryKey: keys.versions(modelId ?? 0),
    queryFn: () => api.getVersions(modelId!),
    enabled: modelId !== null,
  });
}

export function useCategories() {
  return useQuery({ queryKey: keys.categories, queryFn: () => api.getCategories() });
}

export function usePartBrands() {
  return useQuery({ queryKey: keys.partBrands, queryFn: () => api.getPartBrands() });
}

export function useProducts(params: ProductQueryParams) {
  return useQuery({
    queryKey: keys.products(params),
    queryFn: () => api.getProducts(params),
    placeholderData: (prev) => prev,
  });
}

export function useProduct(slug: string) {
  return useQuery({
    queryKey: keys.product(slug),
    queryFn: () => api.getProduct(slug),
  });
}

export function useProductsByIds(ids: number[]) {
  return useQuery({
    queryKey: keys.productsByIds(ids),
    queryFn: () => api.getProductsByIds(ids),
    enabled: ids.length > 0,
  });
}
