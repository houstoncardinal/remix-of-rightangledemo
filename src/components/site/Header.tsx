import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Menu,
  Search,
  X,
} from "lucide-react";

import logoAsset from "@/assets/ras-logo-blue.png.asset.json";
import {
  CAREERS_URL,
  SERVICE_REQUEST_URL,
  divisions,
  searchItems,
} from "@/data/site";

const navLinkClass =
  "font-display text-[0.82rem] font-semibold tracking-[0.055em] text-foreground uppercase transition-colors hover:text-primary";

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return searchItems.slice(0, 7);
    return searchItems.filter((item) =>
      `${item.title} ${item.description}`.toLowerCase().includes(normalized),
    );
  }, [query]);

  useEffect(() => {
    if (!searchOpen && !menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSearchOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [searchOpen, menuOpen]);

  const closeSearch = () => {
    setSearchOpen(false);
    setQuery("");
  };

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border bg-background shadow-header">
        <div className="site-container grid h-20 grid-cols-[minmax(0,1fr)_auto] items-center gap-4 lg:h-24 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-7">
          <Link to="/" aria-label="Right Angle Solutions home" className="shrink-0">
            <img
              src={logoAsset.url}
              alt="RAS — Right Angle Solutions"
              className="h-12 w-auto lg:h-[4.4rem]"
            />
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center justify-center gap-5 lg:flex xl:gap-7">
            <Link to="/about-us" className={navLinkClass}>
              About
            </Link>
            <details className="group relative">
              <summary className={`${navLinkClass} flex cursor-pointer list-none items-center gap-1`}>
                Divisions <ChevronDown className="size-3.5" aria-hidden="true" />
              </summary>
              <div className="absolute left-1/2 top-full w-[25rem] -translate-x-1/2 border-t-4 border-primary bg-popover pt-3 shadow-card">
                <Link
                  to="/divisions"
                  className="flex items-center justify-between px-5 py-3 font-display text-lg font-semibold uppercase text-foreground hover:bg-accent"
                >
                  Division overview <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                {divisions.map((division) => (
                  <Link
                    key={division.path}
                    to={division.path}
                    className="block border-t border-border px-5 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  >
                    {division.title}
                  </Link>
                ))}
              </div>
            </details>
            <Link to="/why-choose-us" hash="industries" className={navLinkClass}>
              Markets
            </Link>
            <Link to="/divisions" className={navLinkClass}>
              Capabilities
            </Link>
            <a href={CAREERS_URL} target="_blank" rel="noreferrer" className={navLinkClass}>
              Careers
            </a>
            <Link to="/contact" className={navLinkClass}>
              Contact
            </Link>
          </nav>

          <div className="hidden shrink-0 items-center gap-5 lg:flex">
            <Link
              to="/why-choose-us"
              className="hidden border-l border-border pl-5 font-display text-[0.7rem] font-semibold leading-[1.25] tracking-[0.04em] uppercase text-foreground transition-colors hover:text-primary xl:block"
            >
              People.<br />Solutions.<br />A stronger tomorrow.
            </Link>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search this website"
              className="grid size-11 place-items-center rounded-sm text-foreground transition-colors hover:bg-accent hover:text-primary"
            >
              <Search className="size-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center gap-1 lg:hidden">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search this website"
              className="grid size-11 place-items-center rounded-sm hover:bg-accent"
            >
              <Search className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={menuOpen}
              className="grid size-11 place-items-center rounded-sm bg-navy text-navy-foreground"
            >
              {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {menuOpen ? (
          <div className="max-h-[calc(100vh-5rem)] overflow-y-auto border-t border-border bg-background lg:hidden">
            <nav aria-label="Mobile navigation" className="site-container py-6">
              <Link to="/about-us" onClick={() => setMenuOpen(false)} className="mobile-nav-link">
                About
              </Link>
              <Link to="/divisions" onClick={() => setMenuOpen(false)} className="mobile-nav-link">
                Divisions overview
              </Link>
              <div className="grid grid-cols-1 border-b border-border py-3 pl-4 sm:grid-cols-2">
                {divisions.map((division) => (
                  <Link
                    key={division.path}
                    to={division.path}
                    onClick={() => setMenuOpen(false)}
                    className="py-2 text-sm text-muted-foreground hover:text-primary"
                  >
                    {division.shortTitle}
                  </Link>
                ))}
              </div>
              <Link
                to="/why-choose-us"
                hash="industries"
                onClick={() => setMenuOpen(false)}
                className="mobile-nav-link"
              >
                Markets
              </Link>
              <a href={CAREERS_URL} target="_blank" rel="noreferrer" className="mobile-nav-link">
                Careers <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
              <Link to="/contact" onClick={() => setMenuOpen(false)} className="mobile-nav-link">
                Contact
              </Link>
              <a
                href={SERVICE_REQUEST_URL}
                target="_blank"
                rel="noreferrer"
                className="mt-5 flex min-h-12 items-center justify-center gap-3 rounded-sm bg-primary px-5 font-display font-semibold uppercase tracking-wide text-primary-foreground"
              >
                Request service <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </nav>
          </div>
        ) : null}
      </header>

      {searchOpen ? (
        <div
          className="fixed inset-0 z-[70] overflow-y-auto bg-navy-deep/90 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="site-search-title"
          onMouseDown={(event) => {
            if (event.currentTarget === event.target) closeSearch();
          }}
        >
          <div className="mx-auto mt-[10vh] w-full max-w-3xl rounded-lg bg-card shadow-card">
            <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-7">
              <div>
                <p className="eyebrow">Find your solution</p>
                <h2 id="site-search-title" className="display-title text-3xl">
                  Search RAS
                </h2>
              </div>
              <button
                type="button"
                onClick={closeSearch}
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
                <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="site-search"
                  autoFocus
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search services, divisions, or company information"
                  className="form-field pl-12 text-lg"
                />
              </div>
              <div className="mt-5 max-h-[45vh] overflow-y-auto">
                {results.length ? (
                  <ul className="divide-y divide-border">
                    {results.map((item) => (
                      <li key={item.path}>
                        <Link
                          to={item.path}
                          onClick={closeSearch}
                          className="group flex items-center justify-between gap-5 py-4"
                        >
                          <span className="min-w-0">
                            <span className="block font-display text-xl font-semibold uppercase text-foreground group-hover:text-primary">
                              {item.title}
                            </span>
                            <span className="mt-1 block text-sm text-muted-foreground">
                              {item.description}
                            </span>
                          </span>
                          <ArrowRight className="size-5 shrink-0 text-primary transition-transform group-hover:translate-x-1" />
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
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
