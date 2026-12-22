/**
 * One shared page scroll lock for every overlay (mobile menu, search, the
 * Request Service dialog). Each overlay holds its own claim; the page stays
 * locked while any claim is held and unlocks the moment the last one is
 * released — so overlays opened from inside one another can never leave the
 * page stuck without scrolling.
 *
 * The lock is applied to <html> (which reserves the scrollbar gutter in
 * styles.css), so locking never shifts the layout sideways.
 */
const claims = new Set<string>();

function apply() {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (claims.size) {
    root.style.overflow = "hidden";
    root.setAttribute("data-scroll-locked", "");
  } else {
    root.style.removeProperty("overflow");
    root.removeAttribute("data-scroll-locked");
    // Clear any legacy body lock left by older code paths.
    document.body.style.removeProperty("overflow");
  }
}

export function lockScroll(owner: string) {
  claims.add(owner);
  apply();
}

export function unlockScroll(owner: string) {
  claims.delete(owner);
  apply();
}
