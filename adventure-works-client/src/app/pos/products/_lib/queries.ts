import { clientFetch } from "@/lib/dal/client-http";
import { productsWithInventoryResponseSchema } from "./schema";

// Query key factory
export const productsKeys = {
  all: ["products"] as const,
  withInventory: () => [...productsKeys.all, "with-inventory"] as const,
};

export async function getProductsWithInventory() {
  const response = await clientFetch("/products/with-inventory", {
    method: "GET",
  });

  console.log(response);

  // Validate response with Zod
  const validated = productsWithInventoryResponseSchema.safeParse(response);

  if (!validated.success) {
    console.error(validated.error);
    return null;
  }

  return validated.data.data;
}
