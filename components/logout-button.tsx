"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { IconLogout } from "@/components/admin/admin-icons";

export function LogoutButton({ className }: { className?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className={
        className ??
        "inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-emerald-950 shadow-[0_6px_18px_-8px_rgba(0,0,0,0.35)] transition hover:bg-emerald-50 hover:text-red-700 disabled:opacity-60"
      }
    >
      <IconLogout className="h-4 w-4" />
      {loading ? "Logging out…" : "Log out"}
    </button>
  );
}
