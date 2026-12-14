import { headers } from "next/headers";

type Geo = {
  city?: string;
  region?: string;
  country?: string;
  timezone?: string;
};

/**
 * Returns the visitor's coarse, IP-based location as Netlify's CDN resolved it. Netlify attaches
 * `x-nf-geo` (base64 JSON) to every request, so no third-party lookup and no browser permission
 * is involved. Only city, region, country and the IP's timezone leave this route: never the IP or
 * coordinates.
 * Off Netlify (local dev) the header is missing and the route returns `{}`.
 */
export async function GET() {
  const h = await headers();
  const geo: Geo = {};

  const raw = h.get("x-nf-geo");
  if (raw) {
    try {
      const data = JSON.parse(Buffer.from(raw, "base64").toString("utf8"));
      geo.city = data.city || undefined;
      geo.region = data.subdivision?.name || undefined;
      geo.country = data.country?.name || data.country?.code || undefined;
      geo.timezone = data.timezone || undefined;
    } catch {
      // Malformed header: fall through to the country-only header below.
    }
  }
  if (!geo.country) geo.country = h.get("x-country") || undefined;

  return Response.json(geo, { headers: { "Cache-Control": "no-store" } });
}
