import type { CartItem, PaymentMethod } from "./types";
import type { NewSaleInput } from "./mutations";

const payMethodMap: Record<PaymentMethod, string> = {
  credit: "CREDIT_CARD",
  cash: "CASH",
  transfer: "TRANSFER",
};

const docTypeMap: Record<string, string> = {
  factura: "BILL",
  "credito-fiscal": "TAX_CREDIT",
  "consumidor-final": "TAX_CREDIT",
};

interface BuildPayloadParams {
  cartItems: CartItem[];
  customerData: {
    documentType: string;
    fullName: string;
    email: string;
    address: string;
    dui: string;
    phone: string;
    nit: string;
  } | null;
  paymentMethod: PaymentMethod;
  total: number;
}

export function buildNewSalePayload(params: BuildPayloadParams): NewSaleInput {
  const { cartItems, customerData, paymentMethod, total } = params;

  return {
    customer: customerData?.fullName ?? "",
    customerEmail: customerData?.email ?? "",
    customerAddress: customerData?.address ?? "",
    customerDui: customerData?.dui ?? "",
    customerPhone: customerData?.phone ?? "",
    customerNit: customerData?.nit ?? "",
    payMethod: payMethodMap[paymentMethod],
    docType: docTypeMap[customerData?.documentType ?? "factura"],
    totalAmount: Number(total.toFixed(2)),
    products: cartItems.map((item) => ({
      productId: item.product.id,
      quantity: item.quantity,
      unitPrice: item.product.price,
    })),
  };
}
