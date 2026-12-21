/**
 * First-party, cookie-free site analytics. Sends one page view per route and
 * one event per conversion click (calls, service requests, downloads) to the
 * `track` server function. Nothing personal is stored; see admin-api.ts.
 */
import { useRouterState } from "@tanstack/react-router";
import { useEffect, useRef } from "react";

import type { EventName } from "@/data/admin";
import { track } from "./admin-api";

const disabled = () =>
  typeof navigator !== "undefined" &&
  (navigator.doNotTrack === "1" ||
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true);

const send = (payload: Parameters<typeof track>[0]["data"]) => {
  if (disabled()) return;
  track({ data: payload }).catch(() => {
    /* analytics must never affect the visitor */
  });
};

/** Maps a clicked link to a conversion event, if it is one. */
function eventFor(href: string): EventName | null {
  const value = href.toLowerCase();
  if (value.startsWith("tel:"))
    return value.includes("8552180440") ? "call_emergency" : "call_office";
  if (value.startsWith("mailto:")) return "email";
  if (value.includes("clienthub.getjobber.com")) return "request_service";
  if (value.includes("indeed.com")) return "careers";
  return null;
}

export function useSiteAnalytics() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const first = useRef(true);

  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    const params = new URLSearchParams(window.location.search);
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
      const name = link ? eventFor(link.getAttribute("href") ?? "") : null;
      if (name)
        send({
          kind: "event",
          path: window.location.pathname,
          event: name,
          referrer: "",
          source: "",
        });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
}
