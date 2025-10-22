export interface Product {
  id: string;
  name: string;
  brand: string;
  image: string;
  price: number;
  currency: string;
  quantity: number;
  status: "Activo" | "Inactivo";
}
