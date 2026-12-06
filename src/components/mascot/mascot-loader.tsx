"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { whenPreloaderDone } from "@/lib/preloader";
import { installAudioUnlock } from "@/lib/sfx";

const Mascot = dynamic(() => import("./mascot").then((m) => m.Mascot), {
  ssr: false,
});

/** Loads the mascot after the intro, so it stays off the critical path. */
export function MascotLoader() {
  const [ready, setReady] = useState(false);
  // Listen for the first click or key press right away, so sound is ready by the time Webby loads.
  useEffect(() => installAudioUnlock(), []);
  useEffect(() => {
    let timer = 0;
    const stop = whenPreloaderDone(() => {
      // Give the hero's first paint a moment so three.js never competes with it.
      timer = window.setTimeout(() => setReady(true), 1200);
    });
    return () => {
      stop();
      window.clearTimeout(timer);
    };
  }, []);
  return ready ? <Mascot /> : null;
}
