import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  Search,
  X,
} from "lucide-react";

import {
  CAREERS_URL,
  EMERGENCY_PHONE,
  EMERGENCY_TEL,
  SERVICE_REQUEST_URL,
  INFO_EMAIL,
  OFFICE_PHONE,
  OFFICE_TEL,
  divisions,
  searchItems,
  type SitePath,
} from "@/data/site";
import { cn } from "@/lib/utils";
import { markets } from "@/data/markets";
import { capabilityStatement, companyInfo, coreCapabilities } from "@/data/company";
import { pillars } from "./pillars";
import { BandIcon } from "./Landing";
import { AccessibilityButton, AccessibilityPanel } from "./AccessibilityPanel";
import { EmergencyBanner } from "./Shared";
import { getPublicSettings } from "@/lib/admin-api";
import { useQuery } from "@tanstack/react-query";

const navLinkClass =
  "relative py-2 font-display text-[0.9rem] font-semibold tracking-[0.06em] text-foreground uppercase transition-colors hover:text-brand after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-brand after:transition-transform after:duration-300 hover:after:scale-x-100";
const activeNavClass = "text-brand after:scale-x-100";

type MenuId = "about" | "divisions" | "markets" | "capabilities";

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<MenuId | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const navRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const headerRef = useRef<HTMLElement>(null);

  // Publish the sticky header's height so in-page navigation can dock beneath it.
  useEffect(() => {
    const node = headerRef.current;
    if (!node) return;
    const publish = () =>
      document.documentElement.style.setProperty(
        "--header-h",
        `${Math.round(node.getBoundingClientRect().height)}px`,
      );
    publish();
    const observer = new ResizeObserver(publish);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Close every overlay whenever the route changes.
  useEffect(() => {
    setMenuOpen(false);
    setOpenMenu(null);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Global shortcuts: Escape closes overlays, ⌘K / Ctrl+K or "/" opens search.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSearchOpen(false);
        setMenuOpen(false);
        setOpenMenu(null);
        return;
      }
      const target = event.target as HTMLElement | null;
      const typing = target?.closest("input, textarea, select, [contenteditable=true]");
      if (
        (event.key === "k" && (event.metaKey || event.ctrlKey)) ||
        (event.key === "/" && !typing)
      ) {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!openMenu) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!navRef.current?.contains(event.target as Node)) setOpenMenu(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [openMenu]);

  useEffect(() => {
    document.body.style.overflow = searchOpen || menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [searchOpen, menuOpen]);

  const hover = (id: MenuId) => ({
    onMouseEnter: () => {
      window.clearTimeout(closeTimer.current);
      setOpenMenu(id);
    },
    onMouseLeave: () => {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = window.setTimeout(() => setOpenMenu(null), 160);
    },
  });

  const aboutActive = pathname === "/about-us" || pathname === "/why-choose-us";
  const divisionsActive = pathname.startsWith("/divisions");

  return (
    <>
      <header
        ref={headerRef}
        className={cn(
          "sticky top-0 z-50 border-b bg-white transition-shadow duration-300",
          scrolled ? "border-border shadow-header" : "border-transparent",
        )}
      >
        <EmergencyBanner />
        <AccessibilityPanel />
        <AnnouncementBar />
        <div
          className={cn(
            "header-main site-container grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 transition-[height] duration-300 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-8",
            scrolled ? "h-[4.25rem] lg:h-[4.75rem]" : "h-[4.75rem] lg:h-[5.75rem]",
          )}
        >
          <Link to="/" aria-label="Right Angle Solutions home" className="shrink-0">
            <img
              src="/brand/ras-logo.svg"
              alt="RAS — Right Angle Solutions"
              width={176}
              height={87}
              className={cn(
                "w-auto transition-[height] duration-300",
                scrolled ? "h-11 lg:h-[3.3rem]" : "h-12 lg:h-[3.9rem]",
              )}
            />
          </Link>

          <nav
            ref={navRef}
            aria-label="Main navigation"
            className="hidden items-center justify-center gap-6 lg:flex xl:gap-9"
          >
            <NavDropdown
              id="about"
              label="About"
              to="/about-us"
              open={openMenu === "about"}
              active={aboutActive}
              onToggle={() => setOpenMenu((current) => (current === "about" ? null : "about"))}
              hover={hover("about")}
              onClose={() => setOpenMenu(null)}
            >
              <MegaPanel
                feature={
                  <MegaFeature
                    eyebrow="Our objective"
                    title={capabilityStatement.motto.join(" ")}
                    links={[
                      { to: "/contact", label: "Contact our team" },
                      { to: "/why-choose-us", label: "Why choose RAS" },
                    ]}
                  />
                }
              >
                <div className="grid grid-cols-2 gap-5">
                  {[
                    {
                      to: "/about-us" as const,
                      title: "Who We Are",
                      text: "Our story, values, leadership and community.",
                      image: "/images/hero-site-lead.jpg",
                    },
                    {
                      to: "/why-choose-us" as const,
                      title: "Why Choose Us",
                      text: "Safety, certifications, coverage and client perspectives.",
                      image: "/images/ras/safety-environmental-team.jpg",
                    },
                  ].map((item) => (
                    <Link key={item.to} to={item.to} className="group block">
                      <span className="block aspect-[16/8] overflow-hidden rounded-sm bg-navy">
                        <img
                          src={item.image}
                          alt=""
                          className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      </span>
                      <span className="mt-4 flex items-center justify-between font-display text-xl font-semibold uppercase leading-tight text-foreground group-hover:text-brand">
                        {item.title}
                        <ArrowRight
                          className="size-4 text-brand transition-transform group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </span>
                      <span className="mt-1 block text-sm leading-snug text-muted-foreground">
                        {item.text}
                      </span>
                    </Link>
                  ))}
                </div>
              </MegaPanel>
            </NavDropdown>

            <NavDropdown
              id="divisions"
              label="Divisions"
              to="/divisions"
              open={openMenu === "divisions"}
              active={divisionsActive}
              onToggle={() =>
                setOpenMenu((current) => (current === "divisions" ? null : "divisions"))
              }
              hover={hover("divisions")}
              onClose={() => setOpenMenu(null)}
            >
              <MegaPanel
                feature={
                  <MegaFeature
                    eyebrow="One relationship."
                    title="Six divisions. One accountable partner."
                    text="A multidisciplinary platform built to solve complex challenges and deliver lasting value."
                    links={[
                      { to: "/divisions", label: "All six divisions" },
                      { to: "/capabilities", label: "Core capabilities" },
                    ]}
                  />
                }
              >
                <div className="grid grid-cols-3 gap-px overflow-hidden rounded-sm border border-border bg-border">
                  {pillars.map((pillar) => {
                    const Icon = pillar.icon;
                    const current = pathname === pillar.path;
                    return (
                      <Link
                        key={pillar.path}
                        to={pillar.path}
                        aria-current={current ? "page" : undefined}
                        className={cn(
                          "group relative flex flex-col gap-3 bg-popover p-5 transition-colors hover:bg-mist-soft/50",
                          current && "bg-mist-soft/50",
                        )}
                      >
                        <span
                          className="absolute inset-x-5 top-0 h-0.5 origin-left scale-x-0 bg-brand transition-transform duration-300 group-hover:scale-x-100"
                          aria-hidden="true"
                        />
                        <Icon className="size-10" />
                        <span className="font-display text-xl font-semibold uppercase leading-none text-foreground group-hover:text-brand">
                          {pillar.title}
                        </span>
                        <span className="text-sm leading-snug text-muted-foreground">
                          {pillar.lines[0]} {pillar.lines[1]}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </MegaPanel>
            </NavDropdown>

            <NavDropdown
              id="markets"
              label="Markets"
              to="/markets"
              open={openMenu === "markets"}
              active={pathname.startsWith("/markets")}
              onToggle={() => setOpenMenu((current) => (current === "markets" ? null : "markets"))}
              hover={hover("markets")}
              onClose={() => setOpenMenu(null)}
            >
              <MegaPanel
                feature={
                  <MegaFeature
                    eyebrow="Our markets"
                    title="Solutions for a more resilient tomorrow."
                    text="See which divisions serve each market—and the evidence behind every one."
                    links={[
                      { to: "/markets", label: "All markets & coverage" },
                      { to: "/why-choose-us", label: "Industries we serve" },
                    ]}
                  />
                }
              >
                <div className="grid grid-cols-4 gap-4">
                  {markets.map((market) => (
                    <Link key={market.path} to={market.path} className="group block">
                      <span className="block aspect-[4/3] overflow-hidden rounded-sm bg-navy">
                        <img
                          src={market.image}
                          alt=""
                          className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      </span>
                      <span className="mt-3 block font-display text-lg font-semibold uppercase leading-tight text-foreground group-hover:text-brand">
                        {market.title}
                      </span>
                      <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">
                        {market.tagline}
                      </span>
                    </Link>
                  ))}
                </div>
              </MegaPanel>
            </NavDropdown>

            <NavDropdown
              id="capabilities"
              label="Capabilities"
              to="/capabilities"
              open={openMenu === "capabilities"}
              active={pathname.startsWith("/capabilities")}
              onToggle={() =>
                setOpenMenu((current) => (current === "capabilities" ? null : "capabilities"))
              }
              hover={hover("capabilities")}
              onClose={() => setOpenMenu(null)}
            >
              <MegaPanel
                feature={
                  <MegaFeature
                    eyebrow="Government contracting"
                    title="Contract-ready."
                    facts={[
                      { label: "UEI", value: companyInfo.uei },
                      { label: "CAGE", value: companyInfo.cage },
                      { label: "CMMC", value: companyInfo.cmmc },
                      { label: "SAM", value: companyInfo.sam },
                    ]}
                    links={[
                      { to: "/capabilities", label: "Capabilities overview" },
                      { to: "/markets/federal-defense", label: "Government & defense" },
                    ]}
                  />
                }
              >
                <div className="grid grid-cols-4 gap-px overflow-hidden rounded-sm border border-border bg-border">
                  {coreCapabilities.map((capability) => (
                    <Link
                      key={capability.id}
                      to={capability.path}
                      className="group flex flex-col gap-2.5 bg-popover p-4 transition-colors hover:bg-mist-soft/50"
                    >
                      <BandIcon icon={capability.icon} className="size-8" />
                      <span className="font-display text-[1.05rem] font-semibold uppercase leading-tight text-foreground group-hover:text-brand">
                        {capability.title}
                      </span>
                      <span className="text-[0.8rem] leading-snug text-muted-foreground">
                        {capability.summary}
                      </span>
                    </Link>
                  ))}
                </div>
              </MegaPanel>
            </NavDropdown>
            <a href={CAREERS_URL} target="_blank" rel="noreferrer" className={navLinkClass}>
              Careers
            </a>
            <Link
              to="/contact"
              className={navLinkClass}
              activeProps={{ className: activeNavClass }}
            >
              Contact
            </Link>
          </nav>

          <div className="hidden shrink-0 items-center gap-2 lg:flex">
            <Link
              to="/why-choose-us"
              className="mr-3 hidden border-l-2 border-brand/70 py-1 pl-5 font-display text-[0.78rem] font-semibold uppercase leading-[1.3] tracking-[0.06em] text-foreground transition-colors hover:text-brand 2xl:block"
            >
              People.
              <br />
              Solutions.
              <br />A stronger tomorrow.
            </Link>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search this website (⌘K)"
              title="Search (⌘K)"
              className="grid size-11 place-items-center rounded-full text-foreground transition-colors hover:bg-mist-soft hover:text-brand"
            >
              <Search className="size-[1.35rem]" strokeWidth={2.2} aria-hidden="true" />
            </button>
            <AccessibilityButton className="size-11 rounded-full text-foreground transition-colors hover:bg-mist-soft hover:text-brand" />
            <a
              href={SERVICE_REQUEST_URL}
              target="_blank"
              rel="noreferrer"
              className="group ml-2 hidden min-h-11 items-center gap-2 whitespace-nowrap rounded-sm bg-brand px-5 font-display text-[0.8rem] font-semibold uppercase tracking-[0.14em] text-primary-foreground shadow-[0_10px_24px_-14px_var(--brand)] transition-colors hover:bg-primary-hover xl:inline-flex"
            >
              Request Service
              <ArrowUpRight
                className="size-3.5 transition-transform group-hover:-translate-y-px group-hover:translate-x-px"
                aria-hidden="true"
              />
            </a>
          </div>

          <div className="flex items-center gap-0.5 lg:hidden">
            <AccessibilityButton className="size-11 rounded-full text-brand-ink transition-colors hover:bg-mist-soft" />
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search this website"
              className="grid size-11 place-items-center rounded-full text-brand-ink transition-colors hover:bg-mist-soft"
            >
              <Search className="size-[1.3rem]" strokeWidth={2} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              className="group relative grid size-11 place-items-center rounded-full text-brand-ink transition-colors hover:bg-mist-soft"
            >
              <span className="relative block h-3.5 w-6" aria-hidden="true">
                <span
                  className={cn(
                    "absolute left-0 h-[2px] w-6 rounded-full bg-current transition-all duration-300",
                    menuOpen ? "top-1.5 rotate-45" : "top-0",
                  )}
                />
                <span
                  className={cn(
                    "absolute left-0 top-1.5 h-[2px] rounded-full bg-current transition-all duration-300",
                    menuOpen ? "w-0 opacity-0" : "w-4 opacity-100",
                  )}
                />
                <span
                  className={cn(
                    "absolute left-0 h-[2px] w-6 rounded-full bg-current transition-all duration-300",
                    menuOpen ? "top-1.5 -rotate-45" : "top-3",
                  )}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      {menuOpen ? <MobileMenu pathname={pathname} onClose={() => setMenuOpen(false)} /> : null}
      {searchOpen ? <SearchDialog onClose={() => setSearchOpen(false)} /> : null}
    </>
  );
}

type MobileGroup = "divisions" | "markets" | "capabilities";

/**
 * Full-screen mobile navigation that always fits the viewport (no scrolling):
 * a primary panel of large rows, drill-down panels for Divisions, Markets and
 * Capabilities, and the two key actions pinned to the bottom.
 */
function MobileMenu({ pathname, onClose }: { pathname: string; onClose: () => void }) {
  const [group, setGroup] = useState<MobileGroup | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  const groups: Record<
    MobileGroup,
    {
      label: string;
      links: { to: SitePath; label: string; meta?: string; icon?: string; image?: string }[];
      all: { to: SitePath; label: string };
    }
  > = {
    divisions: {
      label: "Divisions",
      links: divisions.map((division) => ({
        to: division.path,
        label: division.title,
        meta: division.lines.join(" "),
        icon: division.icon.dark,
      })),
      all: { to: "/divisions", label: "All divisions" },
    },
    markets: {
      label: "Markets",
      links: markets.map((market) => ({
        to: market.path,
        label: market.title,
        meta: market.tagline,
        image: market.image,
      })),
      all: { to: "/markets", label: "All markets" },
    },
    capabilities: {
      label: "Capabilities",
      links: coreCapabilities.map((capability) => ({
        to: capability.path,
        label: capability.title,
      })),
      all: { to: "/capabilities", label: "All capabilities" },
    },
  };

  const primary: (
    | { kind: "group"; id: MobileGroup; label: string; active: boolean }
    | { kind: "link"; to: SitePath; label: string }
    | { kind: "external"; href: string; label: string }
  )[] = [
    { kind: "link", to: "/about-us", label: "About Us" },
    {
      kind: "group",
      id: "divisions",
      label: "Divisions",
      active: pathname.startsWith("/divisions"),
    },
    { kind: "group", id: "markets", label: "Markets", active: pathname.startsWith("/markets") },
    {
      kind: "group",
      id: "capabilities",
      label: "Capabilities",
      active: pathname.startsWith("/capabilities"),
    },
    { kind: "link", to: "/why-choose-us", label: "Why Choose Us" },
    { kind: "external", href: CAREERS_URL, label: "Careers" },
    { kind: "link", to: "/contact", label: "Contact" },
  ];

  const rowClass =
    "group flex h-full min-h-11 w-full items-center gap-4 text-left font-display text-[clamp(1.15rem,4.6vw,1.45rem)] font-semibold uppercase tracking-[0.05em] text-brand-ink transition-colors active:text-brand";
  const current = group ? groups[group] : null;

  return (
    <div
      id="mobile-nav"
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
      className="fixed inset-0 z-[80] flex h-[100dvh] flex-col bg-white animate-in fade-in duration-200 lg:hidden"
    >
      {/* Top row */}
      <div className="site-container flex h-16 shrink-0 items-center justify-between border-b border-border">
        <Link to="/" onClick={onClose} aria-label="Right Angle Solutions home">
          <img
            src="/brand/ras-logo.svg"
            alt="RAS — Right Angle Solutions"
            width={176}
            height={87}
            className="h-11 w-auto"
          />
        </Link>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close navigation"
          className="grid size-11 place-items-center rounded-full border border-border text-brand-ink transition-colors hover:bg-mist-soft"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>

      {/* Panels */}
      <nav
        aria-label="Mobile navigation"
        className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain"
      >
        {current && group ? (
          <div
            key={group}
            className="site-container flex h-full flex-col animate-in slide-in-from-right-6 fade-in duration-200"
          >
            <div className="flex shrink-0 items-center justify-between gap-3 pb-1 pt-3">
              <button
                type="button"
                onClick={() => setGroup(null)}
                className="-ml-2 inline-flex min-h-11 items-center gap-1.5 px-2 font-display text-sm font-semibold uppercase tracking-[0.16em] text-brand"
              >
                <ChevronLeft className="size-4" aria-hidden="true" /> Menu
              </button>
              <Link
                to={current.all.to}
                onClick={onClose}
                className="inline-flex min-h-11 items-center gap-1.5 font-display text-sm font-semibold uppercase tracking-[0.16em] text-brand"
              >
                {current.all.label} <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <p className="shrink-0 font-display text-[1.7rem] font-bold uppercase leading-none tracking-[0.02em] text-brand-ink">
              {current.label}
            </p>
            <ul className="mt-3 flex min-h-0 flex-1 flex-col divide-y divide-border border-t border-border pb-3">
              {current.links.map((link) => {
                const active = pathname === link.to;
                return (
                  <li key={link.to} className="flex max-h-[5.25rem] min-h-11 flex-1">
                    <Link
                      to={link.to}
                      onClick={onClose}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex w-full items-center gap-3.5 py-1.5 transition-colors active:bg-mist-soft/50",
                        active ? "text-brand" : "text-brand-ink",
                      )}
                    >
                      {link.icon ? (
                        <img
                          src={link.icon}
                          alt=""
                          width={36}
                          height={50}
                          className="h-7 w-6 shrink-0 object-contain"
                        />
                      ) : null}
                      {link.image ? (
                        <img
                          src={link.image}
                          alt=""
                          className="size-10 shrink-0 rounded-sm object-cover"
                        />
                      ) : null}
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-[1.02rem] font-semibold uppercase leading-tight tracking-[0.03em]">
                          {link.label}
                        </span>
                        {link.meta ? (
                          <span className="mt-0.5 block truncate text-[0.8rem] text-muted-foreground">
                            {link.meta}
                          </span>
                        ) : null}
                      </span>
                      <ArrowRight
                        className={cn("size-4 shrink-0", active ? "text-brand" : "text-brand/40")}
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : (
          <div className="site-container flex h-full flex-col animate-in fade-in duration-200">
            <ul className="flex min-h-0 flex-1 flex-col divide-y divide-border py-1">
              {primary.map((item, index) => {
                const number = (
                  <span className="w-7 shrink-0 font-display text-xs font-semibold tabular-nums tracking-[0.1em] text-brand/50">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                );
                const active =
                  item.kind === "group"
                    ? item.active
                    : item.kind === "link" && pathname === item.to;
                return (
                  <li key={item.label} className="flex max-h-20 min-h-11 flex-1">
                    {item.kind === "group" ? (
                      <button
                        type="button"
                        onClick={() => setGroup(item.id)}
                        className={cn(rowClass, active && "text-brand")}
                      >
                        {number}
                        <span className="flex-1">{item.label}</span>
                        <ChevronRight
                          className="size-5 shrink-0 text-brand/60"
                          aria-hidden="true"
                        />
                      </button>
                    ) : item.kind === "link" ? (
                      <Link
                        to={item.to}
                        onClick={onClose}
                        aria-current={active ? "page" : undefined}
                        className={cn(rowClass, active && "text-brand")}
                      >
                        {number}
                        <span className="flex-1">{item.label}</span>
                        <ArrowRight className="size-5 shrink-0 text-brand/40" aria-hidden="true" />
                      </Link>
                    ) : (
                      <a href={item.href} target="_blank" rel="noreferrer" className={rowClass}>
                        {number}
                        <span className="flex-1">{item.label}</span>
                        <ArrowUpRight
                          className="size-5 shrink-0 text-brand/40"
                          aria-hidden="true"
                        />
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
            {/* Brand card — only when the screen has room to spare. */}
            <Link
              to="/about-us"
              onClick={onClose}
              className="surface-dark relative isolate mb-4 mt-2 hidden shrink-0 overflow-hidden rounded-sm bg-navy-deep p-5 [@media(min-height:780px)]:block"
            >
              <img
                src="/images/field/crew-briefing-sunrise.jpg"
                alt=""
                className="absolute inset-0 -z-10 size-full object-cover opacity-45"
              />
              <span
                className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,var(--navy-deep)_30%,transparent)]"
                aria-hidden="true"
              />
              <span className="block font-display text-xl font-semibold uppercase leading-tight text-on-dark">
                People. Solutions.
                <br />A stronger tomorrow.
              </span>
              <span className="mt-2 block font-display text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-mist">
                17+ years · 20 states · 24/7/365
              </span>
            </Link>
          </div>
        )}
      </nav>

      {/* Actions */}
      <div className="shrink-0 border-t border-border bg-background pb-[max(0.9rem,env(safe-area-inset-bottom))] pt-3">
        <div className="site-container grid grid-cols-2 gap-2.5">
          <a
            href={SERVICE_REQUEST_URL}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-12 items-center justify-center gap-2 rounded-sm bg-brand px-3 font-display text-[0.82rem] font-semibold uppercase tracking-[0.12em] text-primary-foreground"
          >
            Request Service <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
          </a>
          <a
            href={EMERGENCY_TEL}
            className="flex min-h-12 flex-col items-center justify-center rounded-sm bg-safety-red px-3 text-white"
          >
            <span className="font-display text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-white/85">
              24/7 Emergency
            </span>
            <span className="whitespace-nowrap font-display text-[0.98rem] font-bold leading-tight tracking-[0.03em]">
              {EMERGENCY_PHONE}
            </span>
          </a>
        </div>
        <p className="site-container mt-2.5 flex items-center justify-between gap-3 text-[0.82rem] text-muted-foreground">
          <a
            href={OFFICE_TEL}
            className="inline-flex min-h-8 items-center gap-1.5 font-semibold text-brand-ink"
          >
            <Phone className="size-3.5 text-brand" aria-hidden="true" /> Office {OFFICE_PHONE}
          </a>
          <a
            href={`mailto:${INFO_EMAIL}`}
            className="inline-flex min-h-8 items-center gap-1.5 font-semibold text-brand-ink"
          >
            <Mail className="size-3.5 text-brand" aria-hidden="true" /> Email us
          </a>
        </p>
      </div>
    </div>
  );
}

function NavDropdown({
  id,
  label,
  to,
  open,
  active,
  onToggle,
  onClose,
  hover,
  children,
}: {
  id: MenuId;
  label: string;
  to: SitePath;
  open: boolean;
  active: boolean;
  onToggle: () => void;
  onClose: () => void;
  hover: { onMouseEnter: () => void; onMouseLeave: () => void };
  children: ReactNode;
}) {
  return (
    <div {...hover} className="flex items-center">
      <Link
        to={to}
        className={cn(navLinkClass, (open || active) && activeNavClass)}
        onFocus={hover.onMouseEnter}
      >
        {label}
      </Link>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-menu`}
        aria-label={`${open ? "Close" : "Open"} ${label} menu`}
        onClick={onToggle}
        className="-mr-1 ml-0.5 grid size-7 place-items-center rounded-full text-foreground transition-colors hover:bg-mist-soft hover:text-brand"
      >
        <ChevronDown
          className={cn("size-4 transition-transform duration-200", open && "rotate-180")}
          aria-hidden="true"
        />
      </button>
      {/* Full-width mega panel, anchored to the sticky header. */}
      <div
        id={`${id}-menu`}
        // Any link chosen in the panel closes the menu at once.
        onClick={(event) => {
          if ((event.target as HTMLElement).closest("a")) onClose();
        }}
        className={cn(
          "absolute inset-x-0 top-full transition-[opacity,transform,visibility] duration-200",
          open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0",
        )}
      >
        <div className="border-t-4 border-brand bg-popover shadow-[0_30px_60px_-25px_rgb(15_25_55/0.45)]">
          {children}
        </div>
      </div>
    </div>
  );
}

function MegaPanel({ children, feature }: { children: ReactNode; feature: ReactNode }) {
  return (
    <div className="site-container grid grid-cols-[minmax(0,1fr)_19rem] gap-8 py-8 xl:grid-cols-[minmax(0,1fr)_21rem] xl:gap-14">
      <div>{children}</div>
      {feature}
    </div>
  );
}

type MegaLink = { label: string; to?: SitePath; href?: string };

function MegaFeature({
  eyebrow,
  title,
  text,
  facts,
  links,
}: {
  eyebrow: string;
  title: string;
  text?: string;
  facts?: { label: string; value: string }[];
  links: MegaLink[];
}) {
  return (
    <div className="surface-dark relative isolate flex flex-col overflow-hidden rounded-sm bg-navy-deep p-6">
      <div className="diagonal-lines absolute inset-0 -z-10 opacity-30" aria-hidden="true" />
      <p className="font-display text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-mist">
        {eyebrow}
      </p>
      <p className="mt-2 font-display text-[1.45rem] font-semibold uppercase leading-[1.1] text-on-dark">
        {title}
      </p>
      {text ? <p className="mt-3 text-sm leading-snug text-on-dark-muted">{text}</p> : null}
      {facts ? (
        <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-sm bg-on-dark/15">
          {facts.map((fact) => (
            <div key={fact.label} className="bg-navy-deep px-3 py-2">
              <dt className="font-display text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-mist">
                {fact.label}
              </dt>
              <dd className="break-all font-display text-[0.85rem] font-bold tracking-[0.04em] text-on-dark">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
      <ul className="mt-auto space-y-1 pt-5">
        {links.map((link) => {
          const className =
            "group flex items-center justify-between gap-3 border-t border-on-dark/10 pt-2.5 font-display text-[0.8rem] font-semibold uppercase tracking-[0.14em] text-on-dark transition-colors hover:text-mist";
          const icon = (
            <ArrowRight
              className="size-4 shrink-0 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          );
          return (
            <li key={link.label}>
              {link.to ? (
                <Link to={link.to} className={className}>
                  {link.label}
                  {icon}
                </Link>
              ) : (
                <a href={link.href} className={className} target="_blank" rel="noreferrer">
                  {link.label}
                  {icon}
                </a>
              )}
            </li>
          );
        })}
      </ul>
      <a
        href={EMERGENCY_TEL}
        className="mt-4 inline-flex items-center gap-2 rounded-sm bg-safety-red px-3 py-2 font-display text-xs font-semibold uppercase tracking-[0.16em] text-white hover:bg-safety-red-hover"
      >
        <Phone className="size-3.5" aria-hidden="true" /> 24/7 Emergency {EMERGENCY_PHONE}
      </a>
    </div>
  );
}

function SearchDialog({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const navigate = useNavigate();

  const results = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return searchItems.slice(0, 8);
    return searchItems.filter((item) => {
      const haystack = `${item.title} ${item.description}`.toLowerCase();
      return terms.every((term) => haystack.includes(term));
    });
  }, [query]);

  useEffect(() => setActiveIndex(0), [query]);

  const go = (index: number) => {
    const item = results[index];
    if (!item) return;
    onClose();
    void navigate({ to: item.path });
  };

  return (
    <div
      className="fixed inset-0 z-[70] overflow-y-auto bg-navy-deep/85 p-4 backdrop-blur-sm animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="site-search-title"
      onMouseDown={(event) => {
        if (event.currentTarget === event.target) onClose();
      }}
    >
      <div className="mx-auto mt-[10vh] w-full max-w-3xl overflow-hidden rounded-sm border-t-4 border-brand bg-card shadow-card animate-in slide-in-from-top-2 duration-200">
        <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-7">
          <div>
            <p className="eyebrow">Find your solution</p>
            <h2 id="site-search-title" className="display-title mt-1 text-3xl">
              Search RAS
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="grid size-11 shrink-0 place-items-center rounded-sm hover:bg-accent"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="p-5 sm:p-7">
          <label htmlFor="site-search" className="sr-only">
            Search pages and services
          </label>
          <div className="relative">
            <Search
              className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              id="site-search"
              autoFocus
              autoComplete="off"
              role="combobox"
              aria-expanded="true"
              aria-controls="site-search-results"
              aria-activedescendant={
                results[activeIndex] ? `search-result-${activeIndex}` : undefined
              }
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown") {
                  event.preventDefault();
                  setActiveIndex((index) => Math.min(index + 1, results.length - 1));
                } else if (event.key === "ArrowUp") {
                  event.preventDefault();
                  setActiveIndex((index) => Math.max(index - 1, 0));
                } else if (event.key === "Enter") {
                  event.preventDefault();
                  go(activeIndex);
                }
              }}
              placeholder="Search services, divisions, or company information"
              className="form-field pl-12 text-lg"
            />
          </div>
          <div className="mt-5 max-h-[45vh] overflow-y-auto">
            {results.length ? (
              <ul id="site-search-results" role="listbox" className="divide-y divide-border">
                {results.map((item, index) => (
                  <li
                    key={item.path}
                    id={`search-result-${index}`}
                    role="option"
                    aria-selected={index === activeIndex}
                  >
                    <Link
                      to={item.path}
                      onClick={onClose}
                      onMouseEnter={() => setActiveIndex(index)}
                      className={cn(
                        "group flex items-center justify-between gap-5 px-3 py-4 transition-colors",
                        index === activeIndex && "bg-mist-soft/60",
                      )}
                    >
                      <span className="min-w-0">
                        <span className="block font-display text-xl font-semibold uppercase text-foreground group-hover:text-brand">
                          {item.title}
                        </span>
                        <span className="mt-1 block text-sm text-muted-foreground">
                          {item.description}
                        </span>
                      </span>
                      <ArrowRight className="size-5 shrink-0 text-brand transition-transform group-hover:translate-x-1" />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="py-10 text-center">
                <p className="font-display text-2xl font-semibold uppercase">No matching pages</p>
                <p className="mt-2 text-muted-foreground">Try “water,” “safety,” or “contact.”</p>
              </div>
            )}
          </div>
          <p className="mt-4 hidden text-xs text-muted-foreground sm:block">
            <kbd className="rounded-sm border border-border px-1.5 py-0.5 font-sans">↑</kbd>{" "}
            <kbd className="rounded-sm border border-border px-1.5 py-0.5 font-sans">↓</kbd> to
            navigate ·{" "}
            <kbd className="rounded-sm border border-border px-1.5 py-0.5 font-sans">Enter</kbd> to
            open ·{" "}
            <kbd className="rounded-sm border border-border px-1.5 py-0.5 font-sans">Esc</kbd> to
            close
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Site-wide announcement, managed in /admin › Website. Dismissal is remembered
 * per message for the browser session.
 */
function AnnouncementBar() {
  const { data } = useQuery({
    queryKey: ["public-settings"],
    queryFn: () => getPublicSettings(),
    staleTime: 60_000,
  });
  const announcement = data?.announcement;
  const key = announcement ? `ras-announcement:${announcement.text}` : "";
  const [dismissed, setDismissed] = useState(true);
  useEffect(() => {
    if (!key) return;
    try {
      setDismissed(sessionStorage.getItem(key) === "1");
    } catch {
      setDismissed(false);
    }
  }, [key]);

  if (!announcement?.enabled || !announcement.text || dismissed) return null;
  const external = announcement.linkUrl.startsWith("http");
  return (
    <div
      className={cn(
        "relative z-[55] text-sm",
        announcement.tone === "alert" ? "bg-red-700 text-white" : "bg-mist text-navy-deep",
      )}
      role="region"
      aria-label="Announcement"
    >
      <div className="site-container flex min-h-10 items-center justify-center gap-3 py-2 pr-8 text-center">
        <span className="font-semibold">{announcement.text}</span>
        {announcement.linkLabel && announcement.linkUrl ? (
          <a
            href={announcement.linkUrl}
            {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
            className="shrink-0 font-display font-semibold uppercase tracking-[0.1em] underline underline-offset-2"
          >
            {announcement.linkLabel} →
          </a>
        ) : null}
      </div>
      <button
        type="button"
        onClick={() => {
          setDismissed(true);
          try {
            sessionStorage.setItem(key, "1");
          } catch {
            /* storage unavailable — dismiss for this page view only */
          }
        }}
        className="absolute right-3 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full hover:bg-black/10"
        aria-label="Dismiss announcement"
      >
        <X className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
