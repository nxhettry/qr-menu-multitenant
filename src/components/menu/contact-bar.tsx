"use client";
import { memo, useCallback, useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { MenuIcon, type MenuIconName } from "./icon";

const itemClass = "flex min-h-11 items-center justify-center gap-1.5 rounded-full px-3 text-[13px] font-semibold transition-colors";

function BarLink({ href, icon, label, primary = false, external = false }: { href: string; icon: MenuIconName; label: string; primary?: boolean; external?: boolean }) {
  return <a href={href} {...(external && { target: "_blank", rel: "noopener noreferrer" })} className={`${itemClass} ${primary ? "bg-accent text-on-accent" : "text-ink hover:bg-surface-muted"}`}>
    <MenuIcon name={icon} className="h-4 w-4" />{label}
  </a>;
}

/** Call, directions and opening hours, always within reach at the bottom of the guest menu. */
export const ContactBar = memo(function ContactBar({ name, phone, map, hours }: { name: string; phone: string | null; map: string | null; hours: [string, string][] }) {
  const [showHours, setShowHours] = useState(false);
  const openHours = useCallback(() => setShowHours(true), []);
  const closeHours = useCallback(() => setShowHours(false), []);
  return <>
    <nav aria-label="Contact the restaurant" className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div className="pointer-events-auto mx-auto flex max-w-md justify-center gap-1 rounded-full border border-line bg-surface/90 p-1.5 shadow-lift backdrop-blur-xl [&>*]:flex-1">
        {phone && <BarLink href={phone} icon="phone" label="Call" primary />}
        {map && <BarLink href={map} icon="pin" label="Directions" external />}
        {!!hours.length && <button type="button" onClick={openHours} className={`${itemClass} text-ink hover:bg-surface-muted`}><MenuIcon name="clock" className="h-4 w-4" />Hours</button>}
      </div>
    </nav>
    {showHours && <Dialog title="Opening hours" description={name} size="sm" onClose={closeHours}>
      <dl className="space-y-2 text-sm">{hours.map(([day, value]) => <div key={day} className="flex justify-between gap-4"><dt className="text-ink-muted">{day}</dt><dd className="text-right font-medium">{value}</dd></div>)}</dl>
    </Dialog>}
  </>;
});
