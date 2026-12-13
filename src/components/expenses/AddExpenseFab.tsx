"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * "Add expense" button on every app page, open to anyone with the link (no
 * editor unlock). It opens the add form on the Money page. Hidden on Money
 * itself (which has its own big button) and on the map, where it would cover
 * the map's attribution.
 */
export function AddExpenseFab() {
  const pathname = usePathname();
  if (pathname === "/money" || pathname.startsWith("/map")) return null;
  return (
    <Link
      href="/money#add"
      className="fixed right-4 z-30 flex min-h-12 items-center gap-2 rounded-xl bg-ember-500 px-4 text-base font-extrabold text-white shadow-lg ring-1 ring-ember-600 bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] md:bottom-6 md:right-6"
    >
      <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
        <path d="M12 5v14M5 12h14" />
      </svg>
      Add expense
    </Link>
  );
}
