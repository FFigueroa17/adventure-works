import { clientFetch } from "@/lib/dal/client-http";

export interface NewSaleProduct {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface NewSaleInput {
  customer: string;
  customerEmail: string;
  customerAddress: string;
  customerDui: string;
  customerPhone: string;
  customerNit: string;
  payMethod: string;
  docType: string;
  totalAmount: number;
  products: NewSaleProduct[];
}

export interface OrderDetail {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  unitPrice: string;
  lineTotal: string;
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  status: string;
  totalAmount: string;
  createdAt: string;
  updatedAt: string;
}

export interface DTE {
  id: string;
  customer: string;
  customerEmail: string;
  customerAddress: string;
  customerDui: string;
  customerPhone: string;
  customerNit: string;
  payMethod: string;
  docType: string;
  numControl: string;
  seal: string;
  salesOrderId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSaleResponseData {
  order: Order;
  details: OrderDetail[];
  dte: DTE;
}

export interface CreateSaleResponse {
  success: boolean;
  message: string;
  data: CreateSaleResponseData;
}

export async function createSale(
  input: NewSaleInput
): Promise<CreateSaleResponse> {
  return clientFetch("/sales/newSale", {
    method: "POST",
    json: input,
  });
}
