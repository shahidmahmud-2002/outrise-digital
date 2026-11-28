"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { adminSections } from "./sections";

export function Sidebar() {
  const path = usePathname();
  return <nav className="admin-sidebar" aria-label="Administration">
    {adminSections.map(item => {
      const href = item.id ? `/admin/${item.id}` : "/admin";
      const active = item.id ? path === href || path.startsWith(`${href}/`) : path === href;
      return <Link aria-current={active ? "page" : undefined} key={item.id} href={href}>{item.label}</Link>;
    })}
  </nav>;
}
