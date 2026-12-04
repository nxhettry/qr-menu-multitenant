"use client";
import { memo, useCallback, useMemo } from "react";
import { formatPrice } from "@/lib/menu/presentation";
import { fieldLabels, formatChangeValue } from "@/lib/restrofuel/change-format";
import { groupReview, type ReviewRow, type RowStatus } from "@/lib/restrofuel/review-groups";
import type { SyncReview } from "@/lib/restrofuel/status";
import { useExpandedSet } from "@/hooks/use-expanded-set";
import { CollapsibleSection } from "@/components/ui/collapsible-section";
import { cardClass } from "@/components/ui/form";

type Pending = NonNullable<SyncReview["pending"]>;

const badgeTones: Record<Exclude<RowStatus, "unchanged"> | "removed", { label: string; className: string }> = {
  new: { label: "New", className: "bg-success-soft text-success" },
  changed: { label: "Changed", className: "bg-warning-soft text-warning" },
  restored: { label: "Back", className: "bg-brand-soft text-brand" },
  removed: { label: "Removed", className: "bg-danger-soft text-danger" },
};
const badgeClass = "inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold";
const cellClass = "px-3 py-2.5 align-top sm:px-4";

const Badge = ({ tone }: { tone: keyof typeof badgeTones }) => <span className={`${badgeClass} ${badgeTones[tone].className}`}>{badgeTones[tone].label}</span>;
const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

const ItemRow = memo(function ItemRow({ row, categories }: { row: ReviewRow; categories: Map<string, string> }) {
  return <tr className={row.status === "unchanged" ? "" : "bg-surface-muted/50"}>
    <td className={`${cellClass} min-w-0`}>
      <span className="flex items-start gap-2">
        <span aria-label={row.veg ? "Vegetarian" : undefined} className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${row.veg ? "bg-veg" : "bg-line-strong"}`} />
        <span className="min-w-0"><span className="break-words font-medium">{row.name}</span>{!row.available && <span className="ml-2 text-xs text-ink-subtle">Sold out</span>}</span>
      </span>
      {!!row.changes.length && <ul className="ml-4 mt-1 space-y-0.5 text-xs leading-5 text-ink-muted">{row.changes.map(change => <li key={change.field}>
        {fieldLabels[change.field] ?? change.field}: <s className="text-ink-subtle">{formatChangeValue(change.field, change.from, categories)}</s> → <span className="text-ink">{formatChangeValue(change.field, change.to, categories)}</span>
      </li>)}</ul>}
    </td>
    <td className={`${cellClass} whitespace-nowrap text-right tabular-nums text-ink-muted`}>{formatPrice(row.priceMinor)}</td>
    <td className={`${cellClass} w-px text-right`}>{row.status !== "unchanged" && <Badge tone={row.status} />}</td>
  </tr>;
});

const tableHead = <thead className="bg-surface-muted text-left text-xs font-semibold uppercase tracking-wide text-ink-subtle">
  <tr><th scope="col" className={cellClass}>Item</th><th scope="col" className={`${cellClass} text-right`}>Price</th><th scope="col" className={`${cellClass} text-right`}>Update</th></tr>
</thead>;

function Counts({ rows }: { rows: ReviewRow[] }) {
  const count = (status: RowStatus) => rows.filter(row => row.status === status).length;
  const parts = ([["new", "new"], ["changed", "changed"], ["restored", "back"]] as const).map(([status, label]) => [count(status), label] as const).filter(([total]) => total);
  return <span className="mt-0.5 flex flex-wrap gap-x-2 text-xs font-normal text-ink-muted">
    <span>{plural(rows.length, "item")}</span>{parts.map(([total, label]) => <span key={label}>· {total} {label}</span>)}
  </span>;
}

/** The fetched RestroFuel menu as category sections, each a table, with what the update does to every item marked. */
export const ReviewMenu = memo(function ReviewMenu({ pending }: { pending: Pending }) {
  const { snapshot, summary } = pending;
  const groups = useMemo(() => groupReview(snapshot, summary), [snapshot, summary]);
  const categories = useMemo(() => new Map(snapshot.categories.map(category => [category.ref, category.name])), [snapshot.categories]);
  const ids = useMemo(() => [...groups.categories.map(category => category.ref), ...(groups.removed.length ? ["removed"] : [])], [groups]);
  const firstChanged = groups.categories.find(category => category.changedCount)?.ref ?? groups.categories[0]?.ref;
  const { open, toggle, expandAll, collapseAll } = useExpandedSet(firstChanged ? [firstChanged] : []);
  const allOpen = ids.length > 0 && ids.every(id => open.has(id));
  const toggleAll = useCallback(() => (allOpen ? collapseAll() : expandAll(ids)), [allOpen, collapseAll, expandAll, ids]);
  const total = snapshot.items.length;

  return <section aria-label="Menu from RestroFuel" className="space-y-3">
    <div className="flex items-center justify-between gap-3">
      <p className="text-sm text-ink-muted">{plural(total, "item")} in {groups.categories.length} {groups.categories.length === 1 ? "category" : "categories"}</p>
      {ids.length > 1 && <button type="button" onClick={toggleAll} className="min-h-11 px-2 text-sm font-semibold text-brand underline-offset-4 hover:underline">{allOpen ? "Collapse all" : "Expand all"}</button>}
    </div>
    {groups.categories.map(category => <CollapsibleSection key={category.ref} id={category.ref} open={open.has(category.ref)} onToggle={toggle}
      className={`${cardClass} overflow-hidden`} headerClassName="px-4 py-3" header={<>
        <span className="flex flex-wrap items-center gap-x-2 text-[15px] font-semibold">{category.name}
          {category.renamedFrom && <span className="text-xs font-normal text-ink-subtle">renamed from <s>{category.renamedFrom}</s></span>}</span>
        <Counts rows={category.rows} />
      </>}>
      <div className="overflow-x-auto border-t border-line">
        <table className="w-full border-collapse text-sm">
          {tableHead}
          <tbody className="divide-y divide-line">{category.rows.map(row => <ItemRow key={row.ref} row={row} categories={categories} />)}</tbody>
        </table>
      </div>
    </CollapsibleSection>)}
    {!!groups.removed.length && <CollapsibleSection id="removed" open={open.has("removed")} onToggle={toggle} className={`${cardClass} overflow-hidden`} headerClassName="px-4 py-3" header={<>
      <span className="block text-[15px] font-semibold">Removed in RestroFuel</span>
      <span className="mt-0.5 block text-xs font-normal text-ink-muted">{plural(groups.removed.length, "item")} will be hidden from your QR menu</span>
    </>}>
      <ul className="divide-y divide-line border-t border-line text-sm">{groups.removed.map(item => <li key={item.ref} className="flex items-center justify-between gap-3 px-4 py-2.5">
        <span className="min-w-0 break-words font-medium">{item.name}</span><Badge tone="removed" />
      </li>)}</ul>
    </CollapsibleSection>}
  </section>;
});
