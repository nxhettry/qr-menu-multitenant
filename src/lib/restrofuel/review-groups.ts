import type { MenuSnapshot } from "./snapshot.ts";
import type { syncSummarySchema } from "./status.ts";
import type { z } from "zod";

type Summary = z.infer<typeof syncSummarySchema>;
type FieldChange = Summary["changed"][number]["fields"][number];

export type RowStatus = "new" | "changed" | "restored" | "unchanged";
export type ReviewRow = {
  ref: string; name: string; priceMinor: number; veg: boolean; available: boolean; status: RowStatus; changes: FieldChange[];
};
export type ReviewCategory = { ref: string; name: string; renamedFrom: string | null; rows: ReviewRow[]; changedCount: number };
export type ReviewGroups = { categories: ReviewCategory[]; removed: Summary["removed"] };

/** Lays the fetched RestroFuel menu out category by category, marking each item with what the update does to it. */
export function groupReview(snapshot: MenuSnapshot, summary: Summary): ReviewGroups {
  const added = new Set(summary.added.map(item => item.ref));
  const restored = new Set(summary.restored.map(item => item.ref));
  const changes = new Map(summary.changed.map(item => [item.ref, item.fields]));
  const renamed = new Map(summary.renamedCategories.map(category => [category.to, category.from]));
  const status = (ref: string): RowStatus => added.has(ref) ? "new" : restored.has(ref) ? "restored" : changes.has(ref) ? "changed" : "unchanged";

  const rowsByCategory = new Map<string, ReviewRow[]>();
  for (const item of snapshot.items) {
    const row: ReviewRow = {
      ref: item.ref, name: item.name, priceMinor: Math.round(item.price * 100), veg: item.isVeg, available: item.isAvailable,
      status: status(item.ref), changes: changes.get(item.ref) ?? [],
    };
    rowsByCategory.set(item.categoryRef, [...(rowsByCategory.get(item.categoryRef) ?? []), row]);
  }
  const categories = [...snapshot.categories].sort((a, b) => a.sortOrder - b.sortOrder)
    .map(category => {
      const rows = rowsByCategory.get(category.ref) ?? [];
      return { ref: category.ref, name: category.name, renamedFrom: renamed.get(category.name) ?? null, rows, changedCount: rows.filter(row => row.status !== "unchanged").length };
    })
    .filter(category => category.rows.length > 0);
  return { categories, removed: summary.removed };
}
