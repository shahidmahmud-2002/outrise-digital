"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";

export function ApplicationForm({ slug, title }: { slug: string; title: string }) {
  const requestId = useRef("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status !== "idle") return;
    const data = new FormData(event.currentTarget);
    requestId.current ||= crypto.randomUUID();
    setStatus("sending");
    setMessage("");
    try {
      const response = await fetch("/api/applications", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(data), consent: data.has("consent"), id: requestId.current, role: slug }),
      });
      const result = await response.json();
      if (!response.ok || !result.saved) {
        const errors = Object.values(result.errors || {}).flat();
        throw new Error([result.message, ...errors].filter(Boolean).join(" ") || "Please try again.");
      }
      setStatus("sent");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Please try again.");
      setStatus("idle");
    }
  }

  return <section id="apply" className="section section--soft"><div className="container lead-layout">
    <div><h2 className="section-subtitle">Apply for this role</h2><p>Tell us about your experience and what you’d like to work on at Outrise.</p></div>
    <div className="lead-form">{status === "sent" ? <p role="status" className="form-success">Application received for {title}. Thank you for applying.</p> :
      <form onSubmit={submit} className="field-grid">
        <div className="field"><label htmlFor="app-name">Full name</label><input id="app-name" name="name" autoComplete="name" minLength={2} maxLength={100} required /></div>
        <div className="field"><label htmlFor="app-email">Email address</label><input id="app-email" name="email" type="email" autoComplete="email" maxLength={254} required /></div>
        <div className="field field--wide"><label htmlFor="app-resume">CV or portfolio link (optional)</label><input id="app-resume" name="resume" type="url" maxLength={500} placeholder="https://" /></div>
        <div className="field field--wide"><label htmlFor="app-experience">Relevant experience</label><textarea id="app-experience" name="experience" required minLength={10} maxLength={3000} rows={5} /></div>
        <div hidden><label>Leave this field empty<input name="trap" tabIndex={-1} autoComplete="off" /></label></div>
        <label className="field--wide"><input type="checkbox" name="consent" required /> I agree to Outrise using these details to review my application. <Link className="text-link" href="/privacy-policy">Privacy policy</Link></label>
        {message && <p className="form-status field--wide" role="alert">{message}</p>}
        <button type="submit" className="button button--primary" disabled={status === "sending"}>{status === "sending" ? "Submitting…" : "Submit application"}</button>
      </form>}</div>
  </div></section>;
}
