"use client";

import { useEffect } from "react";

/** Scroll viewport to the static mushaf canvas for the active Quran page. */
export function MushafAnchorScroll({ mushafPage }: { mushafPage: number }) {
  useEffect(() => {
    const el = document.getElementById(`mushaf-print-page-${mushafPage}`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [mushafPage]);

  return null;
}
