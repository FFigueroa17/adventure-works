export { useSalesStore } from "./store";
export { useSalesData } from "./hooks";
export * from "./types";
export * from "./constants";

export function formatCurrency(value: number | string): string {
  const numericValue = typeof value === "string" ? parseFloat(value) : value;
  return `$ ${numericValue.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
