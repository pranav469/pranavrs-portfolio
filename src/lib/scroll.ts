import type Lenis from "lenis";

let instance: Lenis | null = null;

export function setLenis(lenis: Lenis | null) {
  instance = lenis;
}

/** Smooth-scroll to a hash like "#work" (or "#top"), falling back to native scrolling. */
export function scrollToHash(hash: string) {
  const top = hash === "#top";
  const target = top ? null : document.querySelector<HTMLElement>(hash);
  if (!top && !target) return;

  if (instance) {
    if (top) instance.scrollTo(0);
    else instance.scrollTo(target as HTMLElement, { offset: -72 });
  } else if (top) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else {
    target?.scrollIntoView({ behavior: "smooth" });
  }
}
