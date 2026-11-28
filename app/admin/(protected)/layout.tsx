import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/site";
import { Logo } from "@/components/ui";
import { Sidebar } from "./sidebar";
import { logout } from "./actions";

export default async function ProtectedAdmin({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const settings = await getSettings();
  return <>
    <a className="skip-link" href="#admin-main">Skip to content</a>
    <header className="admin-top"><Link href="/admin"><Logo settings={settings} /></Link><div><Link href="/">View website</Link><form action={logout}><button type="submit" className="button button--outline">Sign out</button></form></div></header>
    <div className="admin-shell"><Sidebar /><main className="admin-main" id="admin-main">{children}</main></div>
  </>;
}
