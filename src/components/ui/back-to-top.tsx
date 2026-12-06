"use client";

import { ArrowUp } from "lucide-react";
import { scrollToHash } from "@/lib/scroll";

export function BackToTop() {
  return (
    <button
      type="button"
      onClick={() => scrollToHash("#top")}
      className="inline-flex items-center gap-2 font-medium transition-colors hover:text-brand"
    >
      Back to top
      <ArrowUp className="h-4 w-4" />
    </button>
  );
}
