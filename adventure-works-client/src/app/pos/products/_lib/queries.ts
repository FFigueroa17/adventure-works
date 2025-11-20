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

  // Validate response with Zod
  const validated = productsWithInventoryResponseSchema.safeParse(response);

  if (!validated.success) {
    throw new Error("Oops! Something went wrong, please try again later.");
  }

  return validated.data.data;
}
