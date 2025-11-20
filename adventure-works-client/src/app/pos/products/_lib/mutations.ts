import { clientFetch } from "@/lib/dal/client-http";
import type { AddProductData } from "./schema";

export async function createProduct(data: AddProductData) {
  const response = await clientFetch("/inventory/product-with-inventory", {
    method: "POST",
    json: data,
  });

  return response;
}
