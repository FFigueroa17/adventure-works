import { CreditCard, Banknote, ArrowRightLeft, FileText } from "lucide-react";

export const PAYMENT_METHODS = [
  {
    id: "credit" as const,
    label: "Tarjeta de crédito",
    icon: CreditCard,
  },
  {
    id: "cash" as const,
    label: "Efectivo",
    icon: Banknote,
  },
  {
    id: "transfer" as const,
    label: "Transferencia",
    icon: ArrowRightLeft,
  },
] as const;

export const DOCUMENT_TYPES = [
  {
    id: "credito-fiscal",
    label: "Crédito fiscal",
    icon: FileText,
  },
  {
    id: "consumidor-final",
    label: "Consumidor final",
    icon: FileText,
  },
  {
    id: "factura",
    label: "Factura",
    icon: FileText,
  },
] as const;

export const TAX_RATE = 0.13; // 13% IVA
