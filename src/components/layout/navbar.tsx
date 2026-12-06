"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useContactDialog } from "@/components/providers/contact-dialog";
import { profile } from "@/content/profile";
import { scrollToHash } from "@/lib/scroll";
import { cn } from "@/lib/utils";
import { Avatar } from "./avatar";
import { ThemeToggle } from "./theme-toggle";

const LINKS = [
  { id: "work", label: "Work" },
  { id: "apps", label: "Apps" },
  { id: "stack", label: "Stack" },
  { id: "experience", label: "Experience" },
] as const;

export function Navbar() {
  const { open: openContact } = useContactDialog();
  const [active, setActive] = useState<string | null>(null);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);
  const indicator = useRef<HTMLSpanElement>(null);

  // Track which section is in the middle of the viewport.
  useEffect(() => {
    const sections = LINKS.map((l) => document.getElementById(l.id)).filter(
      (el): el is HTMLElement => !!el,
    );
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => io.observe(s));

    const onScroll = () => {
      if (window.scrollY < 200) setActive(null);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Slide the pill behind the active link.
  useEffect(() => {
    const pill = indicator.current;
    const item = active
      ? listRef.current?.querySelector<HTMLElement>(`[data-id="${active}"]`)
      : null;
    if (!pill) return;
    if (!item) {
      pill.style.opacity = "0";
      return;
    }
    pill.style.opacity = "1";
    pill.style.left = `${item.offsetLeft}px`;
    pill.style.width = `${item.offsetWidth}px`;
  }, [active]);

  // Hide on scroll down, show on scroll up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 8) return;
      setHidden(y > last && y > 160);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Mobile menu: lock scroll, close on Escape.
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const go = (hash: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    // Let the menu release its scroll lock before scrolling.
    requestAnimationFrame(() => scrollToHash(hash));
  };

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-canvas"
      >
        Skip to content
      </a>

      <header
        className={cn(
          "fixed inset-x-0 top-4 z-50 flex justify-center px-3 transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)]",
          hidden && !open ? "-translate-y-24" : "translate-y-0",
        )}
      >
        <nav
          aria-label="Main"
          className="relative flex w-full max-w-[900px] items-center justify-between gap-2 rounded-full border border-rule bg-surface/80 p-1.5 shadow-[0_10px_40px_-12px_rgb(16_17_20/0.25)] backdrop-blur-xl"
        >
          <a
            href="#top"
            aria-label={`${profile.name}, back to top`}
            onClick={go("#top")}
            className="flex items-center gap-2 rounded-full py-1 pr-3 pl-1"
          >
            <Avatar className="h-8 w-8" />
            <span className="hidden text-[15px] font-semibold tracking-[-0.02em] sm:inline">
              {profile.name}
            </span>
          </a>

          <ul ref={listRef} className="relative hidden items-center lg:flex">
            <span
              ref={indicator}
              aria-hidden
              className="absolute top-0 h-full rounded-full bg-ink opacity-0 transition-[left,width,opacity] duration-500 ease-[cubic-bezier(.2,.8,.2,1)]"
            />
            {LINKS.map((l) => (
              <li key={l.id} data-id={l.id} className="relative">
                <a
                  href={`#${l.id}`}
                  onClick={go(`#${l.id}`)}
                  className={cn(
                    "block rounded-full px-3 py-2 text-[14px] font-medium whitespace-nowrap transition-colors duration-300",
                    active === l.id
                      ? "text-canvas"
                      : "text-ink-2 hover:text-ink",
                  )}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-1">
            <ThemeToggle />
            <button
              type="button"
              onClick={openContact}
              className="rounded-full bg-brand px-4 py-2 text-[14px] font-semibold text-on-brand transition-opacity hover:opacity-90"
            >
              Let&apos;s talk
            </button>
            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
              className="grid h-9 w-9 place-items-center rounded-full text-ink lg:hidden"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>
      </header>

      {open && (
        <div className="fixed inset-0 z-40 flex flex-col justify-center gap-2 bg-canvas px-8 lg:hidden">
          {LINKS.map((l, i) => (
            <a
              key={l.id}
              href={`#${l.id}`}
              onClick={go(`#${l.id}`)}
              className="flex items-baseline gap-4 py-2 text-5xl font-semibold tracking-[-0.04em]"
            >
              <span className="text-sm font-medium text-ink-2 tabular-nums">
                0{i + 1}
              </span>
              {l.label}
            </a>
          ))}
        </div>
      )}
    </>
  );
}
