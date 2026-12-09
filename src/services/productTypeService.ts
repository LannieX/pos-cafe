import { ProductCategory } from "@/types/productType";
import { ApiServices } from "./api.service";

type CategoryResponse<T> = { data: T };
type CategoryInput = { name: string; desc: string; isActive: boolean };

export function getProductTypeDropdown(): Promise<CategoryResponse<ProductCategory[]>> {
  return ApiServices("GET", "/product-type");
}

export function saveProductCategory(input: CategoryInput, id?: number): Promise<CategoryResponse<ProductCategory>> {
  return id === undefined
    ? ApiServices("POST", "/product-type", input)
    : ApiServices("PATCH", `/product-type/${id}`, input);
}
