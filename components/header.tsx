"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { navLinks, type Service, type SiteSettings } from "@/lib/content";

type MenuService = Pick<Service, "slug" | "group" | "title" | "short">;

export function Header({ settings, services }: { settings: SiteSettings; services: MenuService[] }) {
  const path = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const disclosure = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const drawer = useRef<HTMLDialogElement>(null);
  const drawerToggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function handlePointer(event: PointerEvent) {
      if (disclosure.current && !disclosure.current.contains(event.target as Node)) setMenuOpen(false);
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && disclosure.current?.contains(document.activeElement)) {
        setMenuOpen(false);
        toggle.current?.focus();
      }
    }
    function handleResize() {
      if (window.innerWidth > 1030 && drawer.current?.open) drawer.current.close();
    }
    document.addEventListener("pointerdown", handlePointer);
    document.addEventListener("keydown", handleEscape);
    window.addEventListener("resize", handleResize);
    return () => {
      document.removeEventListener("pointerdown", handlePointer);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const close = () => {
    setMenuOpen(false);
    drawer.current?.close();
  };

  const labels = { core: "Core Marketing", growth: "Growth Solutions" };
  const logo = settings.logo || "/images/brand/temporary-wordmark.svg";

  function navLink(item: (typeof navLinks)[number]) {
    return <Link key={item.href} className="nav-link" aria-current={path === item.href ? "page" : undefined} onClick={close} href={item.href}>{item.label}</Link>;
  }

  return <header className="site-header">
    <div className="container header-inner">
      <Link href="/" className="brand-link" aria-label={`${settings.business_name} home`} onClick={close}>
        <Image src={logo} alt="" className="wordmark" width={180} height={45} unoptimized preload />
      </Link>
      <nav className="desktop-nav" aria-label="Main navigation">
        {navLinks.slice(0, 2).map(navLink)}
        <div className="nav-services" ref={disclosure} onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false);
        }}>
          <button type="button" ref={toggle} className="nav-link nav-button" aria-expanded={menuOpen} aria-controls="service-menu" onClick={() => setMenuOpen(value => !value)}>
            Services <ChevronDown size={15} aria-hidden="true" />
          </button>
          <div className="mega-menu" id="service-menu" hidden={!menuOpen}>
            <div className="mega-menu-head"><p>Find the right service for your business.</p><Link href="/services" onClick={close}>All services</Link></div>
            <div className="mega-groups">
              {(["core", "growth"] as const).map(group => <div key={group}>
                <p className="menu-label">{labels[group]}</p>
                {services.filter(service => service.group === group).map(service => <Link key={service.slug} href={`/services/${service.slug}`} onClick={close}>
                  <span>{service.title}</span>{group === "core" && <small>{service.short}</small>}
                </Link>)}
              </div>)}
            </div>
          </div>
        </div>
        {navLinks.slice(2).map(navLink)}
      </nav>
      <Link href="/#growth-audit" className="button button--primary header-cta" data-event="cta_click">{settings.audit_label}</Link>
      <button type="button" className="icon-button mobile-toggle" aria-label="Open navigation" ref={drawerToggle} onClick={() => drawer.current?.showModal()}><Menu aria-hidden="true" /></button>
    </div>
    <dialog className="mobile-drawer" ref={drawer} onClose={() => drawerToggle.current?.focus()} aria-label="Main navigation">
      <div className="drawer-head">
        <Link href="/" onClick={close} aria-label={`${settings.business_name} home`}>
          <Image src={settings.favicon || "/icons/temporary-symbol.svg"} className="brand-symbol" width={42} height={42} alt="" unoptimized />
        </Link>
        <button type="button" className="icon-button" aria-label="Close navigation" onClick={close}><X aria-hidden="true" /></button>
      </div>
      <nav className="drawer-nav" aria-label="Mobile navigation">
        {navLinks.slice(0, 2).map(navLink)}
        <details>
          <summary className="nav-link">Services <ChevronDown size={16} aria-hidden="true" /></summary>
          <Link href="/services" onClick={close}>All services</Link>
          {(["core", "growth"] as const).map(group => <div key={group}>
            <p className="menu-label">{labels[group]}</p>
            {services.filter(service => service.group === group).map(service => <Link key={service.slug} href={`/services/${service.slug}`} onClick={close}>{service.title}</Link>)}
          </div>)}
        </details>
        {navLinks.slice(2).map(navLink)}
        <Link href="/#growth-audit" onClick={close} className="button button--primary" data-event="cta_click">{settings.audit_label}</Link>
      </nav>
    </dialog>
  </header>;
}
