"use client";

import Link from "next/link";

export default function AdminError({ reset }: { reset: () => void }) {
  return <section className="admin-panel">
    <h1>Couldn’t load this page.</h1><p>Try again or return to the overview.</p>
    <div className="actions">
      <button type="button" className="button button--primary" onClick={reset}>Try again</button>
      <Link className="button button--outline" href="/admin">Overview</Link>
    </div>
  </section>;
}
