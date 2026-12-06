const DONE_EVENT = "preloader:done";

/** Called by the Preloader when it finishes or is skipped. */
export function markPreloaderDone() {
  document.documentElement.dataset.intro = "done";
  window.dispatchEvent(new Event(DONE_EVENT));
}

/** Runs `cb` now if the preloader already finished/was skipped, otherwise once it does. Returns a cleanup. */
export function whenPreloaderDone(cb: () => void): () => void {
  if (document.documentElement.dataset.intro === "done") {
    cb();
    return () => {};
  }
  window.addEventListener(DONE_EVENT, cb, { once: true });
  return () => window.removeEventListener(DONE_EVENT, cb);
}
