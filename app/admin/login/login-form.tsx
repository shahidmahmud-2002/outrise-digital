"use client";

import { useActionState } from "react";
import { signIn } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(signIn, {});
  return <form action={action} className="admin-form">
    <label>Email address <input name="email" type="email" autoComplete="username" required maxLength={254} /></label>
    <label>Password <input name="password" type="password" autoComplete="current-password" required maxLength={256} /></label>
    {state.error && <p role="alert" className="form-status">{state.error}</p>}
    <button className="button button--primary" type="submit" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
  </form>;
}
