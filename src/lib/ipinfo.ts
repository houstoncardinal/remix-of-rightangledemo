/**
 * Optional IPinfo lookups (server-only). Set IPINFO_TOKEN to turn them on.
 *
 * Used for two things on the first page of each visit:
 *  - filling in city / state when Netlify's edge location is missing, and
 *  - naming the organization behind a visit (e.g. a city utilities department
 *    or a defense contractor) so /admin › Analytics can show which
 *    organizations are researching RAS.
 *
 * The IP itself is never stored. Lookups are cached in memory, time out
 * quickly and fail silently, so a slow or missing IPinfo never affects the site.
 */

export type IpDetails = {
  city: string;
  /** Two-letter state code for US visitors, otherwise the region name. */
  region: string;
  country: string;
  /** Organization name, or "" for consumer internet providers and unknowns. */
  org: string;
};

const US_STATES: Record<string, string> = {
  Alabama: "AL",
  Alaska: "AK",
  Arizona: "AZ",
  Arkansas: "AR",
  California: "CA",
  Colorado: "CO",
  Connecticut: "CT",
  Delaware: "DE",
  "District of Columbia": "DC",
  Florida: "FL",
  Georgia: "GA",
  Hawaii: "HI",
  Idaho: "ID",
  Illinois: "IL",
  Indiana: "IN",
  Iowa: "IA",
  Kansas: "KS",
  Kentucky: "KY",
  Louisiana: "LA",
  Maine: "ME",
  Maryland: "MD",
  Massachusetts: "MA",
  Michigan: "MI",
  Minnesota: "MN",
  Mississippi: "MS",
  Missouri: "MO",
  Montana: "MT",
  Nebraska: "NE",
  Nevada: "NV",
  "New Hampshire": "NH",
  "New Jersey": "NJ",
  "New Mexico": "NM",
  "New York": "NY",
  "North Carolina": "NC",
  "North Dakota": "ND",
  Ohio: "OH",
  Oklahoma: "OK",
  Oregon: "OR",
  Pennsylvania: "PA",
  "Rhode Island": "RI",
  "South Carolina": "SC",
  "South Dakota": "SD",
  Tennessee: "TN",
  Texas: "TX",
  Utah: "UT",
  Vermont: "VT",
  Virginia: "VA",
  Washington: "WA",
  "West Virginia": "WV",
  Wisconsin: "WI",
  Wyoming: "WY",
  "Puerto Rico": "PR",
  Guam: "GU",
};

/**
 * Networks that tell you nothing about who is visiting: consumer and mobile
 * ISPs, cloud hosts and VPNs. Visits from these are not shown as organizations.
 */
const NOT_AN_ORGANIZATION =
  /comcast|charter|spectrum|cox |cox communications|verizon|at&t|att services|t-mobile|sprint|frontier|centurylink|lumen|windstream|mediacom|optimum|altice|suddenlink|rcn|wow!|wideopenwest|starlink|space exploration|hughes|viasat|google fiber|sonic|ziply|consolidated communications|tds telecom|cable one|sparklight|astound|grande|wave broadband|cellco|amazon|aws|google llc|microsoft|azure|digitalocean|linode|akamai|cloudflare|ovh|hetzner|vultr|oracle|choopa|leaseweb|m247|datacamp|private internet|nordvpn|expressvpn|mullvad|proton|apple inc|icloud|facebook|meta platforms/i;

const PRIVATE_IP = /^(10\.|127\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|::1$|fc|fd|fe80)/i;

const cache = new Map<string, { at: number; value: IpDetails | null }>();
const CACHE_MS = 12 * 60 * 60 * 1000;
const CACHE_MAX = 2000;

export const ipinfoEnabled = () => Boolean(process.env["IPINFO_TOKEN"]?.trim());

/** Cleans "AS7018 Some Organization, Inc." down to "Some Organization". */
export function organizationName(raw: string | undefined): string {
  if (!raw) return "";
  const name = raw
    .replace(/^AS\d+\s+/i, "")
    .replace(/,?\s+(inc|llc|l\.l\.c|ltd|corp|corporation|co)\.?$/i, "")
    .trim();
  if (!name || NOT_AN_ORGANIZATION.test(raw) || NOT_AN_ORGANIZATION.test(name)) return "";
  return name.slice(0, 80);
}

export async function lookupIp(ip: string): Promise<IpDetails | null> {
  const token = process.env["IPINFO_TOKEN"]?.trim();
  if (!token || !ip || PRIVATE_IP.test(ip)) return null;

  const hit = cache.get(ip);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.value;

  let value: IpDetails | null = null;
  try {
    const response = await fetch(
      `https://ipinfo.io/${encodeURIComponent(ip)}/json?token=${encodeURIComponent(token)}`,
      { headers: { accept: "application/json" }, signal: AbortSignal.timeout(1500) },
    );
    if (response.ok) {
      const json = (await response.json()) as {
        city?: string;
        region?: string;
        country?: string;
        org?: string;
        company?: { name?: string };
        bogon?: boolean;
      };
      if (!json.bogon) {
        const country = (json.country ?? "").toUpperCase();
        const region = json.region ?? "";
        value = {
          city: json.city ?? "",
          region: country === "US" ? (US_STATES[region] ?? region) : region,
          country,
          // Paid plans include the company that uses the address; prefer it.
          org: organizationName(json.company?.name) || organizationName(json.org),
        };
      }
    }
  } catch {
    value = null;
  }

  if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value!);
  cache.set(ip, { at: Date.now(), value });
  return value;
}
