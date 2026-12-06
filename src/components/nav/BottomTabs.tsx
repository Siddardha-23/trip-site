"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  PRIMARY_SEGMENTS,
  MORE_SEGMENTS,
  MORE_ICON,
} from "@/components/nav/segments";
import { NavIcon } from "@/components/nav/NavIcon";

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Mobile-first bottom tab bar (hidden on wide viewports, where the sidebar
 * takes over). Shows four primary destinations plus a More tab that opens a
 * bottom sheet with the overflow sections, so the bar stays uncrowded on a
 * phone the way Instagram's five-icon bar does.
 */
export function BottomTabs() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  // Lock body scroll while the sheet is open.
  useEffect(() => {
    if (!moreOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [moreOpen]);

  const moreActive = MORE_SEGMENTS.some((s) => isActive(pathname, s.href));

  return (
    <>
      {/* Overflow sheet */}
      {moreOpen ? (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMoreOpen(false)}
            className="absolute inset-0 bg-ink-900/40 backdrop-blur-sm"
          />
          <div className="animate-sheet-up absolute inset-x-0 bottom-0 rounded-t-3xl border-t border-[color:var(--border)] bg-surface px-4 pb-[calc(2rem+env(safe-area-inset-bottom,0px))] pt-3 shadow-2xl overscroll-contain">
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-sand-200" aria-hidden />
            <p className="px-2 pb-2 text-sm font-bold text-muted">
              More
            </p>
            <ul className="grid grid-cols-2 gap-2">
              {MORE_SEGMENTS.map((segment) => {
                const active = isActive(pathname, segment.href);
                return (
                  <li key={segment.href}>
                    <Link
                      href={segment.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMoreOpen(false)}
                      className={`flex items-center gap-3 rounded-2xl px-4 py-4 text-sm font-medium transition-colors ${
                        active
                          ? "bg-ember-500/15 text-clay-700"
                          : "bg-sand-50 text-ink-800 active:bg-sand-100"
                      }`}
                    >
                      <NavIcon path={segment.icon} className="h-5 w-5" />
                      {segment.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      ) : null}

      <nav
        aria-label="Primary"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[color:var(--border)] bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      >
        <ul className="flex items-stretch justify-between px-1">
          {PRIMARY_SEGMENTS.map((segment) => {
            const active = isActive(pathname, segment.href);
            return (
              <li key={segment.href} className="flex-1">
                <Link
                  href={segment.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex flex-col items-center gap-0.5 min-h-14 justify-center py-2 text-sm font-bold transition-colors ${
                    active ? "text-ember-600" : "text-muted"
                  }`}
                >
                  <NavIcon path={segment.icon} className="h-6 w-6" />
                  {segment.label}
                </Link>
              </li>
            );
          })}
          <li className="flex-1">
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              aria-expanded={moreOpen}
              aria-haspopup="dialog"
              className={`flex w-full flex-col items-center gap-0.5 min-h-14 justify-center py-2 text-sm font-bold transition-colors ${
                moreActive || moreOpen ? "text-ember-600" : "text-muted"
              }`}
            >
              <NavIcon path={MORE_ICON} className="h-6 w-6" />
              More
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
}
