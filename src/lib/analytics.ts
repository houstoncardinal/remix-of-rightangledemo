/**
 * First-party, cookie-free site analytics. Sends one page view per route and
 * one event per conversion click (calls, emails, directions, service
 * requests, careers) to the `track` server function.
 *
 * Phone, email and map clicks also carry context so the admin dashboard can
 * show exactly where calls come from: the page, where on the page (header,
 * footer, a named section), the link's text, scroll depth, time on page, the
 * visit's landing page and source, viewport and input type. Nothing is
 * stored in the browser and no IP address or identity is kept; see
 * admin-api.ts.
 */
import { useRouterState } from "@tanstack/react-router";
import { useEffect, useRef } from "react";

import type { EventName } from "@/data/admin";
import { PHONES } from "@/data/contact";
import { track } from "./admin-api";

type Payload = Parameters<typeof track>[0]["data"];

const disabled = () =>
  typeof navigator !== "undefined" &&
  (navigator.doNotTrack === "1" ||
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true);

const send = (payload: Payload) => {
  if (disabled()) return;
  track({ data: payload }).catch(() => {
    /* analytics must never affect the visitor */
  });
};

/* This visit, kept in memory only (resets when the tab is closed). */
const visit = {
  landing: "",
  source: "",
  campaign: "",
  pages: 0,
  pageStart: 0,
};

const digits = (value: string) => value.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
const EMERGENCY_DIGITS = digits(PHONES.emergency.tel);

/** Maps a clicked link to a conversion event, if it is one. */
function eventFor(href: string): { name: EventName; kind?: "call" | "email" | "map" } | null {
  const value = href.toLowerCase();
  if (value.startsWith("tel:"))
    return {
      name: digits(value) === EMERGENCY_DIGITS ? "call_emergency" : "call_office",
      kind: "call",
    };
  if (value.startsWith("mailto:")) return { name: "email", kind: "email" };
  if (/google\.[a-z.]+\/maps|maps\.google\.|maps\.apple\.com/.test(value))
    return { name: "directions", kind: "map" };
  if (value.includes("clienthub.getjobber.com")) return { name: "request_service" };
  if (value.includes("indeed.com")) return { name: "careers" };
  return null;
}

const clean = (value: string | null | undefined, max = 120) =>
  (value ?? "").replace(/\s+/g, " ").trim().slice(0, max);

/** A readable label for a landmark or section. */
function regionLabel(element: Element): string {
  const labelled = element.getAttribute("aria-labelledby");
  if (labelled) {
    const text = labelled
      .split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent ?? "")
      .join(" ");
    if (clean(text)) return clean(text, 80);
  }
  const aria = element.getAttribute("aria-label");
  if (aria) return clean(aria, 80);
  const heading = element.querySelector("h1, h2, h3");
  if (heading) return clean(heading.textContent, 80);
  return element.id ? element.id.replace(/-/g, " ") : "";
}

/** Where on the page a link sits, e.g. "Header · Emergency bar". */
function placementOf(link: HTMLElement) {
  const explicit = link.closest("[data-placement]")?.getAttribute("data-placement");
  const area = link.closest(".emergency-bar")
    ? "Header · Emergency bar"
    : link.closest('[role="dialog"]')
      ? `Overlay · ${regionLabel(link.closest('[role="dialog"]')!) || "Dialog"}`
      : link.closest("header")
        ? "Header"
        : link.closest("footer")
          ? "Footer"
          : link.closest("main")
            ? "Page content"
            : "Page";
  const region = link.closest("section, article, aside, nav, [role='region'], address");
  const section = region && !region.matches("header *, footer > *") ? regionLabel(region) : "";
  return {
    placement: clean(
      explicit || (section && area === "Page content" ? `Page · ${section}` : area),
      100,
    ),
    section: clean(section, 100),
  };
}

function lineOf(href: string, kind: "call" | "email" | "map", link: HTMLElement) {
  if (kind === "call") {
    const number = digits(href);
    if (number === EMERGENCY_DIGITS) return PHONES.emergency.label;
    if (number === digits(PHONES.office.tel)) return PHONES.office.label;
    return number;
  }
  if (kind === "email") return href.replace(/^mailto:/i, "").split("?")[0] ?? "";
  return clean(link.textContent, 80) || "Map";
}

function contactDetail(link: HTMLElement, href: string, kind: "call" | "email" | "map") {
  const { placement, section } = placementOf(link);
  const doc = document.documentElement;
  const scrollable = Math.max(1, doc.scrollHeight - window.innerHeight);
  return {
    kind,
    target:
      kind === "call" ? `+1${digits(href)}` : kind === "email" ? lineOf(href, kind, link) : "map",
    line: lineOf(href, kind, link),
    title: clean(document.title, 150),
    placement,
    section,
    label: clean(link.getAttribute("aria-label") || link.textContent, 120),
    viewport: `${window.innerWidth}×${window.innerHeight}`,
    scroll: Math.min(100, Math.round((window.scrollY / scrollable) * 100)),
    seconds: Math.max(0, Math.round((Date.now() - visit.pageStart) / 1000)),
    pages: visit.pages,
    landing: visit.landing,
    visitSource: visit.source,
    campaign: visit.campaign,
    language: clean(navigator.language, 20),
    input: (window.matchMedia("(pointer: coarse)").matches ? "touch" : "mouse") as
      "touch" | "mouse",
  };
}

export function useSiteAnalytics() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const first = useRef(true);

  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    const params = new URLSearchParams(window.location.search);
    if (first.current) {
      visit.landing = pathname;
      const utm = params.get("utm_source") ?? "";
      let referrerHost = "";
      try {
        referrerHost = document.referrer ? new URL(document.referrer).hostname : "";
      } catch {
        /* malformed referrer */
      }
      visit.source =
        utm ||
        (referrerHost && referrerHost !== window.location.hostname ? referrerHost : "Direct");
      visit.campaign = params.get("utm_campaign") ?? "";
    }
    visit.pages += 1;
    visit.pageStart = Date.now();
    send({
      kind: "view",
      path: pathname,
      // The external referrer only applies to the first page of a visit.
      referrer: first.current ? document.referrer : "",
      source: first.current ? (params.get("utm_source") ?? "") : "",
    });
    first.current = false;
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (window.location.pathname.startsWith("/admin")) return;
      const link = (event.target as HTMLElement | null)?.closest("a");
      if (!link) return;
      const href = link.getAttribute("href") ?? "";
      const match = eventFor(href);
      if (!match) return;
      send({
        kind: "event",
        path: window.location.pathname,
        event: match.name,
        referrer: "",
        source: "",
        ...(match.kind ? { detail: contactDetail(link, href, match.kind) } : {}),
      });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
}
