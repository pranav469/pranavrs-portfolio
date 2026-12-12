"use client";

import { useEffect } from "react";
import { sendVisit } from "@/lib/emailjs";

const OWNER_KEY = "pf_owner";
const DAY_KEY = "pf_visit_day";
const SEEN_KEY = "pf_seen";
const BOT_UA =
  /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit/i;

type Geo = { city?: string; region?: string; country?: string };

/**
 * Emails Pranav when someone opens the portfolio, at most once per browser per day. The location
 * is IP-based (from /api/geo), so the visitor is never asked for permission. Skips local dev,
 * bots, and the owner's own browser (open the site once with `?me=1` to opt out).
 * Every failure is silent: visitors never see anything.
 */
export function VisitNotifier() {
  useEffect(() => {
    void notify().catch(() => {});
  }, []);
  return null;
}

async function notify() {
  const { hostname, search, pathname } = window.location;
  if (new URLSearchParams(search).get("me") === "1") {
    localStorage.setItem(OWNER_KEY, "1");
  }
  if (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    navigator.webdriver ||
    BOT_UA.test(navigator.userAgent) ||
    localStorage.getItem(OWNER_KEY) === "1"
  ) {
    return;
  }

  const today = new Date().toISOString().slice(0, 10);
  if (localStorage.getItem(DAY_KEY) === today) return;
  // Mark before sending so a fast reload can't send twice.
  localStorage.setItem(DAY_KEY, today);

  const returning = localStorage.getItem(SEEN_KEY) === "1";
  localStorage.setItem(SEEN_KEY, "1");

  const geo: Geo = await fetch("/api/geo", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => ({}));

  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const place =
    [geo.city, geo.region, geo.country].filter(Boolean).join(", ") ||
    `${timezone} (timezone)`;
  const who = returning ? "Returning visitor" : "New visitor";
  const now = new Date();

  const message = [
    `${who} from ${place}`,
    "",
    `Time (IST): ${now.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}`,
    `Time (theirs): ${now.toLocaleString()} ${timezone}`,
    `Page: ${pathname}${search}`,
    `Came from: ${document.referrer || "direct / unknown"}`,
    `Language: ${navigator.language}`,
    `Screen: ${screen.width}×${screen.height}`,
    `Device: ${navigator.userAgent}`,
  ].join("\n");

  try {
    await sendVisit({ from_name: `${who} from ${place}`, message });
  } catch {
    // Let the next page load try again today.
    localStorage.removeItem(DAY_KEY);
  }
}
