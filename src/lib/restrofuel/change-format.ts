import { formatPrice } from "../menu/presentation.ts";

export const fieldLabels: Record<string, string> = {
  name: "Name", description: "Description", price_minor: "Price", diet: "Veg label",
  is_available: "Availability", categoryRef: "Category", addons: "Add-ons",
};

export function formatChangeValue(field: string, value: unknown, categories: Map<string, string>) {
  if (field === "price_minor" && typeof value === "number") return formatPrice(value);
  if (field === "is_available") return value ? "Available" : "Sold out";
  if (field === "diet") return value === "VEG" ? "Veg" : "No label";
  if (field === "addons") return Array.isArray(value) && value.length ? `${value.length} add-on${value.length === 1 ? "" : "s"}` : "None";
  if (field === "categoryRef") return categories.get(String(value)) ?? "Another category";
  return typeof value === "string" && value ? value : "None";
}
