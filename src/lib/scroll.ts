import type Lenis from "lenis";

let instance: Lenis | null = null;

export function setLenis(lenis: Lenis | null) {
  instance = lenis;
}

/** Smooth-scroll to a hash like "#work" (or "#top"), falling back to native scrolling. */
export function scrollToHash(hash: string, onComplete?: () => void) {
  const top = hash === "#top";
  const target = top ? null : document.querySelector<HTMLElement>(hash);
  if (!top && !target) {
    onComplete?.();
    return;
  }

  if (instance) {
    const options = { onComplete };
    if (top) instance.scrollTo(0, options);
    else instance.scrollTo(target as HTMLElement, { offset: -72, ...options });
  } else {
    if (top) window.scrollTo({ top: 0, behavior: "smooth" });
    else target?.scrollIntoView({ behavior: "smooth" });
    if (onComplete) window.setTimeout(onComplete, 900);
  }
}
