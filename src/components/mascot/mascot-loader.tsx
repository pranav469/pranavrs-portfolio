"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { whenPreloaderDone } from "@/lib/preloader";

const Mascot = dynamic(() => import("./mascot").then((m) => m.Mascot), {
  ssr: false,
});

/** Loads the mascot after the intro, so it stays off the critical path. */
export function MascotLoader() {
  const [ready, setReady] = useState(false);
  useEffect(() => whenPreloaderDone(() => setReady(true)), []);
  return ready ? <Mascot /> : null;
}
