import { afterEach, describe, expect, it, vi } from "vitest";

import { ipinfoEnabled, lookupIp, organizationName } from "./ipinfo";

describe("organizationName", () => {
  it("keeps real organizations and trims the ASN and suffix", () => {
    expect(organizationName("AS12345 Orange County Water District")).toBe(
      "Orange County Water District",
    );
    expect(organizationName("AS999 Lockheed Martin Corporation")).toBe("Lockheed Martin");
  });

  it("drops consumer ISPs, mobile carriers and cloud hosts", () => {
    for (const raw of [
      "AS7922 Comcast Cable Communications, LLC",
      "AS21928 T-Mobile USA, Inc.",
      "AS16509 Amazon.com, Inc.",
      "AS15169 Google LLC",
      "",
    ])
      expect(organizationName(raw), raw).toBe("");
  });
});

describe("lookupIp", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("does nothing without a token or for private addresses", async () => {
    vi.stubEnv("IPINFO_TOKEN", "");
    expect(ipinfoEnabled()).toBe(false);
    expect(await lookupIp("8.8.8.8")).toBeNull();
    vi.stubEnv("IPINFO_TOKEN", "test");
    expect(await lookupIp("192.168.1.4")).toBeNull();
  });

  it("maps US states to codes and caches the answer", async () => {
    vi.stubEnv("IPINFO_TOKEN", "test");
    const fetch = vi.fn(async () =>
      Response.json({
        city: "Anaheim",
        region: "California",
        country: "US",
        org: "AS1 City of Anaheim",
      }),
    );
    vi.stubGlobal("fetch", fetch);
    const first = await lookupIp("203.0.113.9");
    expect(first).toEqual({
      city: "Anaheim",
      region: "CA",
      country: "US",
      org: "City of Anaheim",
    });
    await lookupIp("203.0.113.9");
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
