import "server-only";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export function publicKeys() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return url && key ? { url, key } : null;
}

export function publicDb() {
  const keys = publicKeys();
  return keys ? createClient(keys.url, keys.key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => fetch(input, { ...init, next: { revalidate: 60, tags: ["public-content"] } }) },
  }) : null;
}

export function serverDb() {
  const keys = publicKeys();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return keys && key ? createClient(keys.url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  }) : null;
}

export async function sessionDb() {
  const keys = publicKeys();
  if (!keys) return null;
  const jar = await cookies();
  return createServerClient(keys.url, keys.key, {
    cookieOptions: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" && !process.env.SITE_URL?.startsWith("http://") },
    cookies: {
      getAll: () => jar.getAll(),
      setAll(all) {
        try {
          all.forEach(({ name, value, options }) => jar.set(name, value, options));
        } catch {
          // Server components cannot set cookies. The admin proxy refreshes them.
        }
      },
    },
  });
}
