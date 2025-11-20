import { Product } from "@/app/pos/products/_lib/schema";

export interface CartItem {
  product: Product;
  quantity: number;
}

export type PaymentMethod = "credit" | "cash" | "transfer";

export type SalesStep =
  | "cart"
  | "customer"
  | "review"
  | "loading"
  | "success"
  | "error";

export interface CustomerData {
  documentType: string;
  fullName: string;
  email: string;
  address: string;
  dui: string;
  phone: string;
  nit: string;
}
