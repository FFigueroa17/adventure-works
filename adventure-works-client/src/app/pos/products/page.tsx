import { Metadata } from "next";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { getProductsWithInventory, productsKeys } from "./_lib/queries";
import { ProductsClient } from "./_components/products-client";

export const metadata: Metadata = {
  title: "Adventure Works | Productos",
  description:
    "Gestiona tu inventario de productos con facilidad. Crea, edita o elimina productos.",
};

export default async function ProductsPage() {
  const queryClient = new QueryClient();

  await queryClient.prefetchQuery({
    queryKey: productsKeys.withInventory(),
    queryFn: getProductsWithInventory,
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ProductsClient />
    </HydrationBoundary>
  );
}
