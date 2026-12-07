"use client";

import type { ReactNode } from "react";

export type MobileBottomNavItem<T extends string> = {
  id: T;
  label: string;
  /** Short label shown under the icon; `label` stays the accessible name. */
  shortLabel?: string;
  icon: ReactNode;
  badge?: number;
};

type MobileBottomNavProps<T extends string> = {
  items: MobileBottomNavItem<T>[];
  activeId: T;
  onSelect: (id: T) => void;
  hidden?: boolean;
};

export function MobileBottomNav<T extends string>({
  items,
  activeId,
  onSelect,
  hidden = false,
}: MobileBottomNavProps<T>) {
  return (
    <nav
      aria-label="Bottom navigation"
      className={`fixed inset-x-0 bottom-0 z-50 pb-[env(safe-area-inset-bottom)] lg:hidden ${hidden ? "hidden" : ""}`}
    >
      {/* Frosted glass bar */}
      <div className="mx-3 mb-2 rounded-2xl border border-white/20 bg-white/80 px-2 pb-1.5 pt-1.5 shadow-[0_4px_24px_rgba(0,0,0,0.08)] ring-1 ring-black/5 backdrop-blur-xl">
        <div className="flex items-center justify-between">
          {items.map((item) => {
            const active = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id)}
                className={
                  "relative flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-xl px-1 py-1.5 transition-all duration-200 " +
                  (active
                    ? "text-brand-700"
                    : "text-slate-400 hover:text-slate-600")
                }
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
              >
                {/* Active indicator dot */}
                {active ? (
                  <span className="absolute -top-0.5 h-1 w-5 rounded-full bg-brand-600" />
                ) : null}

                <span className={`flex h-6 w-6 items-center justify-center transition-transform duration-200 ${active ? "scale-110" : ""}`}>
                  {item.icon}
                </span>
                <span className={`w-full truncate text-center text-[10px] leading-tight ${active ? "font-bold" : "font-medium"}`}>
                  {item.shortLabel ?? item.label}
                </span>

                {item.badge && item.badge > 0 ? (
                  <span className="absolute -right-0.5 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">
                    {item.badge > 99 ? "99+" : item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
