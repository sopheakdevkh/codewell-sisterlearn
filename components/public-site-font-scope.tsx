"use client";

import { useEffect } from "react";

/** Marks the document as a public website page so KM-only fonts apply here, not in admin/dashboard. */
export function PublicSiteFontScope() {
  useEffect(() => {
    document.documentElement.dataset.site = "public";
    return () => {
      delete document.documentElement.dataset.site;
    };
  }, []);

  return null;
}
