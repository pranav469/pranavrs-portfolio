"use client";

import { useSyncExternalStore } from "react";
import { profile } from "@/content/profile";

const formatter = new Intl.DateTimeFormat("en-IN", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
  timeZone: profile.timezone,
});

const subscribe = (cb: () => void) => {
  const id = setInterval(cb, 15_000);
  return () => clearInterval(id);
};

/** Live local time for the owner. Empty on the server, filled in after hydration. */
export function LocalTime() {
  const time = useSyncExternalStore(
    subscribe,
    () => formatter.format(new Date()),
    () => "",
  );
  return <span className="tabular-nums">{time ? `${time} IST` : " "}</span>;
}
