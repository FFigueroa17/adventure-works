import { Product } from "../../products/_lib/types";

export interface CartItem {
  product: Product;
  quantity: number;
}

export type PaymentMethod = "credit" | "cash" | "transfer";

export type SalesStep = "cart" | "customer" | "review" | "loading" | "success";

export interface CustomerData {
  documentType: string;
  fullName: string;
  email: string;
  address: string;
  dui: string;
  phone: string;
  nit: string;
}
