import { httpJson } from "./http";
import type { ApiProduct } from "../types";

const BASE_URL = "https://fakestoreapi.com";

type ApiProductCreateUpdate = {
  title: string;
  price: number;
  description: string;
  image: string;
  category: string;
};

export async function listProducts(): Promise<ApiProduct[]> {
  return httpJson<ApiProduct[]>(`${BASE_URL}/products`);
}

export async function createProduct(
  payload: ApiProductCreateUpdate
): Promise<ApiProduct> {
  return httpJson<ApiProduct>(`${BASE_URL}/products`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateProduct(
  id: number,
  payload: ApiProductCreateUpdate
): Promise<ApiProduct> {
  return httpJson<ApiProduct>(`${BASE_URL}/products/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function deleteProduct(id: number): Promise<unknown> {
  return httpJson<unknown>(`${BASE_URL}/products/${id}`, {
    method: "DELETE",
  });
}
