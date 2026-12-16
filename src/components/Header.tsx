"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MenuIcon } from "./Icons";

const LINKS = [
  { href: "/buy", label: "Buy" },
  { href: "/rent", label: "Rent" },
  { href: "/loans", label: "Loans" },
];

export default function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Transparent only on the home page, before scrolling. Solid white everywhere else.
  const solid = pathname !== "/" || scrolled || open;

  return (
    <>
      <header className={`hdr${solid ? " solid" : ""}`}>
        <div className="hbar">
          <Link className="brand" href="/" aria-label="Greha, home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="logo" src={solid ? "/logo-dark.svg" : "/logo-white.svg"} alt="Greha" />
          </Link>
          <nav className="nav" aria-label="Main">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} className={pathname.startsWith(l.href) ? "on" : ""}>
                {l.label}
              </Link>
            ))}
          </nav>
          <button
            className="menub"
            aria-label="Menu"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            <MenuIcon />
          </button>
        </div>
      </header>
      <div className={`mpanel${open ? " open" : ""}`} onClick={() => setOpen(false)}>
        <Link href="/buy">Buy a property</Link>
        <Link href="/rent">Rent a property</Link>
        <Link href="/loans">Loans</Link>
      </div>
    </>
  );
}
