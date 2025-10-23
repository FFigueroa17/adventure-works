import { serverFetch } from "@/lib/dal/http";

export const getProducts = async () => {
  const data = await serverFetch("/products", { auth: true });
  return data;
};
