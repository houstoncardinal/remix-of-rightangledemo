import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  // One client per request: a module-level QueryClient leaks cached data between SSR requests.
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    // New pages always open at the top, instantly (the stylesheet's smooth
    // scrolling is kept for in-page anchors only). Back/forward restores position.
    scrollRestoration: true,
    scrollRestorationBehavior: "instant",
    // Load a page's code as soon as a link is hovered or focused, so clicks
    // (e.g. in the mega menus) open the page immediately.
    defaultPreload: "intent",
    // Lets Query own freshness; set caching defaults on the QueryClient, not the router.
    defaultPreloadStaleTime: 0,
  });

  return router;
};
