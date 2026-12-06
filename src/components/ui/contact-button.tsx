"use client";

import { ArrowUpRight } from "lucide-react";
import { useContactDialog } from "@/components/providers/contact-dialog";

/** Opens the "Let's talk" dialog. */
export function ContactButton({ children }: { children: React.ReactNode }) {
  const { open } = useContactDialog();
  return (
    <button
      type="button"
      onClick={open}
      className="group inline-flex items-center gap-2 rounded-full bg-brand px-7 py-4 text-[16px] font-semibold text-on-brand transition-transform duration-300 hover:-translate-y-0.5"
    >
      {children}
      <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </button>
  );
}
