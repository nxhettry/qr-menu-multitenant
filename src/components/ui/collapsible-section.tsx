"use client";
import { memo, useCallback, useId, type ReactNode } from "react";
import { MenuIcon } from "@/components/menu/icon";

/** A section whose header button shows or hides its content. State lives with the parent so it can expand all. */
export const CollapsibleSection = memo(function CollapsibleSection({ id, open, onToggle, header, className = "", headerClassName = "", children }: {
  id: string; open: boolean; onToggle: (id: string) => void; header: ReactNode; className?: string; headerClassName?: string; children: ReactNode;
}) {
  const panelId = useId();
  const toggle = useCallback(() => onToggle(id), [id, onToggle]);
  return <section className={className}>
    <h3 className="m-0 text-inherit">
      <button type="button" aria-expanded={open} aria-controls={panelId} onClick={toggle} className={`flex min-h-12 w-full items-center gap-3 text-left ${headerClassName}`}>
        <span className="min-w-0 flex-1">{header}</span>
        <MenuIcon name="chevron" className={`h-4 w-4 shrink-0 text-ink-subtle transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
    </h3>
    <div id={panelId} hidden={!open}>{open && children}</div>
  </section>;
});
