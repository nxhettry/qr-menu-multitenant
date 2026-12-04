"use client";
import { useCallback, useState } from "react";

/** Open/closed state for a list of accordion sections, with bulk expand and collapse. */
export function useExpandedSet(initial: readonly string[]) {
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set(initial));
  const toggle = useCallback((id: string) => setOpen(current => {
    const next = new Set(current);
    if (!next.delete(id)) next.add(id);
    return next;
  }), []);
  const expand = useCallback((id: string) => setOpen(current => current.has(id) ? current : new Set(current).add(id)), []);
  const expandAll = useCallback((ids: readonly string[]) => setOpen(new Set(ids)), []);
  const collapseAll = useCallback(() => setOpen(new Set()), []);
  return { open, toggle, expand, expandAll, collapseAll };
}
