import type { FC, SVGProps } from "react";

import { cn } from "@/lib/utils";

/**
 * The icons the public site repeats most (arrows, checks, chevrons…), drawn
 * once in a hidden sprite (<IconSprite />, rendered by the root layout) and
 * referenced with <use>. Each icon then costs ~100 bytes of HTML instead of
 * ~400 for a full inline lucide SVG, which matters on pages with 100+ checks
 * and arrows: smaller HTML, a better text-to-HTML ratio and faster parsing.
 *
 * Drop-in for the lucide-react components of the same name: className,
 * strokeWidth and aria-* work as before. Paths are lucide's (ISC licence).
 * Stroke and fill come from the `.ico` rule in styles.css, so utilities such
 * as `fill-current` still apply.
 */
const PATHS = {
  "arrow-right": '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  "arrow-up-right": '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  "chevron-down": '<path d="m6 9 6 6 6-6"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  phone:
    '<path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"/>',
  mail: '<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/>',
  "map-pin":
    '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  star: '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/>',
} as const;

type IconName = keyof typeof PATHS;
type IconProps = Omit<SVGProps<SVGSVGElement>, "strokeWidth"> & { strokeWidth?: number | string };

/** The hidden <symbol> sheet every sprite icon points at. Render once. */
export function IconSprite() {
  const symbols = (Object.keys(PATHS) as IconName[])
    .map((name) => `<symbol id="i-${name}" viewBox="0 0 24 24">${PATHS[name]}</symbol>`)
    .join("");
  return (
    <svg
      aria-hidden="true"
      width="0"
      height="0"
      style={{ position: "absolute" }}
      dangerouslySetInnerHTML={{ __html: symbols }}
    />
  );
}

function sprite(name: IconName): FC<IconProps> {
  function Icon({ className, strokeWidth, style, ...props }: IconProps) {
    return (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        className={cn("ico", className)}
        style={strokeWidth === undefined ? style : { ...style, strokeWidth }}
        {...props}
      >
        <use href={`#i-${name}`} />
      </svg>
    );
  }
  Icon.displayName = `Icon(${name})`;
  return Icon;
}

export const ArrowRight = sprite("arrow-right");
export const ArrowUpRight = sprite("arrow-up-right");
export const Check = sprite("check");
export const ChevronDown = sprite("chevron-down");
export const Plus = sprite("plus");
export const Phone = sprite("phone");
export const Mail = sprite("mail");
export const MapPin = sprite("map-pin");
export const Star = sprite("star");
