"use client";

import { startTransition, useActionState, type FormEvent, type ReactNode } from "react";
import type { AdminState } from "./actions";

export function AdminForm({ action, children, submit = "Save changes", danger = false }: {
  action: (state: AdminState, form: FormData) => Promise<AdminState>;
  children: ReactNode;
  submit?: string;
  danger?: boolean;
}) {
  const [state, dispatch, pending] = useActionState(action, {});
  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => dispatch(data));
  }
  return <form className="admin-form" onSubmit={send} action={dispatch}>
    {children}
    {state.message && <p className={state.ok ? "form-success" : "form-status"} role={state.ok ? "status" : "alert"}>{state.message}</p>}
    <button className={`button ${danger ? "button--outline danger" : "button--primary"}`} type="submit" disabled={pending}>
      {pending ? "Working…" : submit}
    </button>
  </form>;
}

export function CopyLink({ url }: { url: string }) {
  const [copied, copy, pending] = useActionState(async () => {
    try {
      await navigator.clipboard.writeText(url);
      return "URL copied";
    } catch {
      return "Select the URL below to copy it";
    }
  }, "");
  return <div className="asset-url">
    <code>{url}</code>
    <button type="button" className="button button--outline" disabled={pending} onClick={() => startTransition(() => copy())}>Copy URL</button>
    <p role="status">{copied}</p>
  </div>;
}
