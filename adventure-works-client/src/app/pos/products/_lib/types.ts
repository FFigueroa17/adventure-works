export interface Product {
  id: string;
  name: string;
  sku: string;
  brand: string;
  image: string;
  price: number;
  currency: string;
  quantity: number;
  status: "Activo" | "Inactivo";
  category: string;
  supplier: string;
  unitCost: number;
}
