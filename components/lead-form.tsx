"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LoaderCircle, LockKeyhole } from "lucide-react";
import { useId, useRef, useState, type HTMLInputTypeAttribute, type ReactNode } from "react";
import { useForm, type FieldError } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { budgets, industries } from "@/lib/content";
import { formSchema, type LeadInput } from "@/lib/validation";
import { track } from "@/components/tracking";

function uuid() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes, value => value.toString(16).padStart(2, "0")).join("");
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join("-");
}

export function LeadForm({ services, source, mode, initialService }: {
  services: { slug: string; title: string }[];
  source: string;
  mode: LeadInput["mode"];
  initialService?: string;
}) {
  const id = useId();
  const router = useRouter();
  const firstTouch = useRef(false);
  const attempt = useRef<{ key: string; data: string } | null>(null);
  const busy = useRef(false);
  const [status, setStatus] = useState("");
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<LeadInput>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      full_name: "", business_name: "", phone: "", email: "", website_url: "", facebook_url: "", industry: undefined, budget: undefined,
      challenge: "", message: "", services: initialService ? [initialService] : [], preferred_date: "", preferred_time: "", consent: false, trap: "", mode,
    },
    mode: "onTouched",
  });
  const consultation = mode === "consultation";
  const title = consultation ? "Request a strategy call" : mode === "audit" ? "Request your growth audit" : "Tell us about your business";
  const submit = consultation ? "Request Strategy Call" : mode === "audit" ? "Request Free Growth Audit" : "Send Inquiry";

  async function send(input: LeadInput) {
    if (busy.current || sent) return;
    busy.current = true;
    setStatus("");
    try {
      const original = { ...input, source };
      const data = JSON.stringify(original);
      const key = attempt.current?.data === data ? attempt.current.key : uuid();
      attempt.current = { key, data };
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...original, request_key: key }),
        signal: AbortSignal.timeout(15000),
      });
      const result = await response.json();
      if (!response.ok) {
        if (result.fields && typeof result.fields === "object") {
          for (const [name, message] of Object.entries(result.fields)) {
            if (name in input && typeof message === "string") setError(name as keyof LeadInput, { message });
          }
        }
        setStatus(typeof result.message === "string" ? result.message : "We couldn’t send your request. Please try again.");
        return;
      }
      setSent(true);
      if (typeof result.eventId === "string") track(consultation ? "consultation_requested" : "lead_submitted", { event_id: result.eventId, form_type: mode, page_path: source });
      router.push(consultation ? "/thank-you?type=consultation" : "/thank-you");
    } catch {
      setStatus("We couldn’t verify your submission. Please try again to check or finish sending it.");
    } finally {
      busy.current = false;
    }
  }

  function formStart() {
    if (firstTouch.current) return;
    firstTouch.current = true;
    track("form_start", { page_path: source, form_type: mode });
  }

  const fieldId = (name: keyof LeadInput) => `${id}-${name}`;
  function errorNode(name: keyof LeadInput, error: FieldError | undefined) {
    return error?.message ? <span className="field-error" id={`${fieldId(name)}-error`}>{error.message}</span> : null;
  }
  function field(name: keyof LeadInput, label: string, options: { type?: HTMLInputTypeAttribute; autocomplete?: string; required?: boolean; max?: number; min?: string } = {}) {
    const error = errors[name] as FieldError | undefined;
    return <div className="field"><label htmlFor={fieldId(name)}>{label}{options.required ? <span aria-hidden="true"> *</span> : null}</label>
      <input id={fieldId(name)} type={options.type ?? "text"} min={options.min} maxLength={options.max} autoComplete={options.autocomplete} aria-required={options.required || undefined} aria-invalid={Boolean(error)} aria-describedby={error ? `${fieldId(name)}-error` : undefined} {...register(name)} />
      {errorNode(name, error)}
    </div>;
  }
  function select(name: "industry" | "budget", label: string, values: readonly string[]) {
    const error = errors[name];
    return <div className="field"><label htmlFor={fieldId(name)}>{label}<span aria-hidden="true"> *</span></label>
      <select id={fieldId(name)} aria-required="true" aria-invalid={Boolean(error)} aria-describedby={error ? `${fieldId(name)}-error` : undefined} defaultValue="" {...register(name)}>
        <option value="" disabled>Select an option</option>{values.map(value => <option value={value} key={value}>{value}</option>)}
      </select>{errorNode(name, error)}
    </div>;
  }
  function textarea(name: "challenge" | "message", label: string, rows: number, required = false) {
    const error = errors[name];
    return <div className="field field--wide"><label htmlFor={fieldId(name)}>{label}{required && <span aria-hidden="true"> *</span>}</label>
      <textarea id={fieldId(name)} rows={rows} maxLength={name === "challenge" ? 1500 : 2000} aria-required={required || undefined} aria-invalid={Boolean(error)} aria-describedby={error ? `${fieldId(name)}-error` : undefined} {...register(name)} />
      {errorNode(name, error)}
    </div>;
  }

  let servicesControl: ReactNode;
  if (services.length) {
    servicesControl = <fieldset className="field field--wide" aria-describedby={errors.services ? `${fieldId("services")}-error` : undefined}>
      <legend>Interested services <span aria-hidden="true">*</span></legend>
      <div className="service-checkboxes">{services.map(service => <label key={service.slug}><input type="checkbox" value={service.slug} {...register("services")} />{service.title}</label>)}</div>
      {errorNode("services", errors.services as FieldError | undefined)}
    </fieldset>;
  } else {
    servicesControl = <p className="form-status field--wide" role="status">Services are temporarily unavailable. Please check back to submit your request.</p>;
  }
  return <form className="lead-form" onFocus={formStart} onSubmit={handleSubmit(send, () => setStatus("Review the highlighted fields to send your request."))} noValidate>
    <div className="form-heading"><h2>{title}</h2><p>Fields marked with * are required.</p></div>
    <div className="field-grid">
      {field("full_name", "Full name", { required: true, autocomplete: "name", max: 100 })}
      {field("business_name", "Business name", { required: true, autocomplete: "organization", max: 160 })}
      {field("phone", "Phone number", { type: "tel", required: true, autocomplete: "tel", max: 32 })}
      {field("email", "Email address", { type: "email", required: true, autocomplete: "email", max: 254 })}
      {field("website_url", "Website URL", { type: "url", autocomplete: "url", max: 500 })}
      {field("facebook_url", "Facebook page URL", { type: "url", max: 500 })}
      {select("industry", "Business industry", [...industries, "Other"])}
      {select("budget", "Monthly advertising budget", budgets)}
      {servicesControl}
      {consultation && <>
        <p className="field-note field--wide">Preferred time is in Bangladesh Standard Time (UTC+6). We’ll contact you to arrange the appointment.</p>
        {field("preferred_date", "Preferred date", { type: "date", required: true })}
        {field("preferred_time", "Preferred time", { type: "time", required: true })}
      </>}
      {textarea("challenge", "Primary business challenge", 3, true)}
      {textarea("message", "Additional message", 2)}
      <div className="trap" aria-hidden="true"><label htmlFor={fieldId("trap")}>Leave this field empty</label><input id={fieldId("trap")} tabIndex={-1} autoComplete="off" {...register("trap")} /></div>
    </div>
    <div className="consent-row"><label><input type="checkbox" required aria-invalid={Boolean(errors.consent)} aria-describedby={errors.consent ? `${fieldId("consent")}-error` : undefined} {...register("consent")} /> <span>I agree to be contacted about my request and have read the <Link href="/privacy-policy" target="_blank">Privacy Policy</Link>. *</span></label>
      {errorNode("consent", errors.consent)}
    </div>
    {status && <p role="alert" className="form-status">{status}</p>}
    {sent && <p role="status" className="form-success">Request received. Opening your confirmation…</p>}
    <button className="button button--primary form-submit" type="submit" disabled={isSubmitting || sent || !services.length}>
      {isSubmitting && <LoaderCircle className="spinner" size={18} aria-hidden="true" />}{sent ? "Request received" : isSubmitting ? "Sending…" : submit}
    </button>
    <p className="form-privacy"><LockKeyhole size={15} aria-hidden="true" />Your details are used to respond to your request.</p>
  </form>;
}
