"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Magnetic, ScrollRevealObserver } from "@/components/motion-primitives";

const NAV_LINKS = [
  { href: "/", label: "Calculator" },
  { href: "/pricing", label: "Pricing" },
  { href: "/methodology", label: "Methodology" },
  { href: "/about", label: "About & FAQ" },
  { href: "/spot-check", label: "Spot-Check" },
  { href: "/import", label: "CSV Import" }
];

export function SiteHeader({ alwaysScrolled = false }: { alwaysScrolled?: boolean }) {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(alwaysScrolled);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (alwaysScrolled) return;
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [alwaysScrolled]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <header className={`site-header ${isScrolled ? "is-scrolled" : ""}`}>
      <ScrollRevealObserver />
      <Link className="wordmark" href="/" aria-label="Meterline home">
        meterline<span>.</span>
      </Link>

      <nav className="desktop-nav" aria-label="Main navigation">
        {NAV_LINKS.map((item) => (
          <Link key={item.href} href={item.href} className={pathname === item.href ? "is-current" : ""}>
            {item.label}
          </Link>
        ))}
        <Magnetic strength={0.18}>
          <Link href="/#builder" className="nav-cta">Run an estimate</Link>
        </Magnetic>
      </nav>

      <button
        type="button"
        className={`hamburger-btn ${menuOpen ? "is-open" : ""}`}
        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((o) => !o)}
      >
        <span />
        <span />
        <span />
      </button>

      {menuOpen && (
        <div className="mobile-drawer" role="dialog" aria-label="Site navigation">
          {NAV_LINKS.map((item) => (
            <Link key={item.href} href={item.href} className={pathname === item.href ? "is-current" : ""}>
              {item.label}
            </Link>
          ))}
          <Link href="/#builder" className="button button-outline" onClick={() => setMenuOpen(false)}>
            Run an estimate
          </Link>
        </div>
      )}
    </header>
  );
}
