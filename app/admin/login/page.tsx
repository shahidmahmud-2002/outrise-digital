import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/site";
import { Logo } from "@/components/ui";
import { LoginForm } from "./login-form";

export default async function Login() {
  const [admin, settings] = await Promise.all([getAdmin(), getSettings()]);
  if (admin) redirect("/admin");
  return <main className="admin-login"><div className="admin-login-card">
    <Link href="/" aria-label="Back to the Outrise Digital website"><Logo settings={settings} /></Link>
    <h1>Administrator sign-in</h1><LoginForm />
    <Link className="text-link" href="/admin/applications">Review job applications</Link>
    <Link className="text-link" href="/">Back to the website</Link>
  </div></main>;
}
