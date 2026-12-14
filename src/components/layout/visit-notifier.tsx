"use client";

import { useEffect } from "react";
import { sendVisit } from "@/lib/emailjs";

const OWNER_KEY = "pf_owner";
const DAY_KEY = "pf_visit_day";
const SEEN_KEY = "pf_seen";
const BOT_UA =
  /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|google-inspectiontool|adsbot|mediapartners/i;
/** Link scanners load the page and leave within seconds; a person stays a little longer. */
const MIN_DWELL_MS = 4000;
const HUMAN_EVENTS = [
  "pointermove",
  "pointerdown",
  "touchstart",
  "keydown",
  "wheel",
  "scroll",
] as const;

type Geo = {
  city?: string;
  region?: string;
  country?: string;
  timezone?: string;
};

/**
 * Emails Pranav when someone opens the portfolio, at most once per browser per day. The location
 * is IP-based (from /api/geo), so the visitor is never asked for permission. Skips local dev,
 * bots, and the owner's own browser (open the site once with `?me=1` to opt out).
 *
 * Email and recruiting link scanners open the page in headless Chrome that hides itself, so the
 * email waits until the page has been open a few seconds and the visitor has moved the pointer,
 * touched, scrolled or typed with the tab visible. Scanners do none of that.
 * Every failure is silent: visitors never see anything.
 */
export function VisitNotifier() {
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("me") === "1") {
      localStorage.setItem(OWNER_KEY, "1");
    }
    if (isExcluded()) return;

    const loadedAt = Date.now();
    let done = false;
    let timer: number | undefined;

    const fire = () => {
      timer = undefined;
      if (done || document.visibilityState !== "visible") return;
      done = true;
      detach();
      void notify().catch(() => {});
    };
    const onActivity = () => {
      if (done || timer !== undefined) return;
      timer = window.setTimeout(
        fire,
        Math.max(0, MIN_DWELL_MS - (Date.now() - loadedAt)),
      );
    };
    const detach = () => {
      for (const e of HUMAN_EVENTS) window.removeEventListener(e, onActivity);
    };

    for (const e of HUMAN_EVENTS) {
      window.addEventListener(e, onActivity, { passive: true });
    }
    return () => {
      done = true;
      detach();
      window.clearTimeout(timer);
    };
  }, []);
  return null;
}

function isExcluded(): boolean {
  const { hostname } = window.location;
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    navigator.webdriver ||
    BOT_UA.test(navigator.userAgent) ||
    !navigator.languages?.length ||
    window.outerWidth === 0 ||
    window.outerHeight === 0 ||
    localStorage.getItem(OWNER_KEY) === "1"
  );
}

/** Minutes east of UTC that `timeZone` is at `at`, or null if the zone is unknown. */
function utcOffset(timeZone: string, at: Date): number | null {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
    }).formatToParts(at);
    const get = (type: string) =>
      Number(parts.find((p) => p.type === type)?.value);
    const local = Date.UTC(
      get("year"),
      get("month") - 1,
      get("day"),
      get("hour"),
      get("minute"),
    );
    const atMinute = Math.floor(at.getTime() / 60000) * 60000;
    return Math.round((local - atMinute) / 60000);
  } catch {
    return null;
  }
}

async function notify() {
  const { search, pathname } = window.location;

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
  const now = new Date();
  // A browser whose clock zone disagrees with its IP's zone is usually a cloud machine
  // (e.g. an Iowa data-center IP running on Los Angeles time).
  const ipOffset = geo.timezone ? utcOffset(geo.timezone, now) : null;
  const browserOffset = utcOffset(timezone, now);
  const suspicious =
    ipOffset !== null && browserOffset !== null && ipOffset !== browserOffset;

  const place =
    [geo.city, geo.region, geo.country].filter(Boolean).join(", ") ||
    `${timezone} (timezone)`;
  const who = returning ? "Returning visitor" : "New visitor";
  const subject = `${suspicious ? "[likely bot] " : ""}${who} from ${place}`;

  const message = [
    subject,
    "",
    `Time (IST): ${now.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}`,
    `Time (theirs): ${now.toLocaleString()} ${timezone}`,
    ...(suspicious
      ? [`IP timezone: ${geo.timezone} (does not match the browser's)`]
      : []),
    `Page: ${pathname}${search}`,
    `Came from: ${document.referrer || "direct / unknown"}`,
    `Language: ${navigator.language}`,
    `Screen: ${screen.width}×${screen.height}`,
    `Device: ${navigator.userAgent}`,
  ].join("\n");

  try {
    await sendVisit({ from_name: subject, message });
  } catch {
    // Let the next page load try again today.
    localStorage.removeItem(DAY_KEY);
  }
}
