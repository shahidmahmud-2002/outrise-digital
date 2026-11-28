"use client";

import Link from "next/link";
import { Upload } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { cvLimit, roleLevels, experienceLevels, noticePeriods, referralSources } from "@/lib/application-fields";
import styles from "@/app/(public)/careers/job.module.css";

function SelectField({ label, name, choices, wide }: { label: string; name: string; choices: readonly string[]; wide?: boolean }) {
  return <label className={wide ? styles.wide : undefined}>{label}
    <select name={name} defaultValue=""><option value="">Select</option>{choices.map(choice => <option key={choice}>{choice}</option>)}</select>
  </label>;
}

export function ApplicationForm({ slug, title, team }: { slug: string; title: string; team: string }) {
  const requestId = useRef("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [message, setMessage] = useState("");
  const [filename, setFilename] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status !== "idle") return;
    const data = new FormData(event.currentTarget);
    const cv = data.get("cv");
    if (!(cv instanceof File) || cv.size > cvLimit || !cv.size) {
      setMessage("Choose a PDF, DOC or DOCX file up to 3 MB."); return;
    }
    const phone = String(data.get("phone") || "").trim().replace(/[\s()-]/g,"");
    data.set("phone", phone ? "+880" + phone.replace(/^(?:\+?880|0)/,"") : "");
    requestId.current ||= crypto.randomUUID();
    data.set("id",requestId.current);
    data.set("role",slug);
    setStatus("sending");
    setMessage("");
    try {
      const response = await fetch("/api/applications", { method: "POST", body: data });
      const result = await response.json();
      if (!response.ok || !result.saved) throw new Error([result.message, ...Object.values(result.errors || {}).flat()].filter(Boolean).join(" ") || "Please try again.");
      setStatus("sent");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Please try again.");
      setStatus("idle");
    }
  }
  return <section id="apply" tabIndex={-1} aria-labelledby="application-heading" className={styles.application}><h2 id="application-heading">Your application</h2>
    {status === "sent" ? <p role="status">Application received for {title}. Thank you for applying.</p> :
      <form onSubmit={submit} className={styles.form}>
        <label>Full name <b>*</b><input name="name" autoComplete="name" placeholder="Your full name" minLength={2} maxLength={100} required /></label>
        <label>Email <b>*</b><input name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required /></label>
        <label>Phone<span className={styles.phone}><span>BD +880</span><input name="phone" type="tel" autoComplete="tel-national" placeholder="1XXXXXXXXX" maxLength={22} /></span></label>
        <label>Portfolio / LinkedIn<input name="resume" type="url" maxLength={500} placeholder="https://…" /></label>
        <div className={styles.wide}><span className={styles.fieldTitle}>Department</span><div className={styles.department}><strong>{team}</strong>Pre-selected for this role</div></div>
        <SelectField label="Role level" name="role_level" choices={roleLevels} />
        <SelectField label="Experience level" name="experience_level" choices={experienceLevels} />
        <label>Expected salary (BDT/month)<input name="expected_salary" placeholder="e.g. 25,000–30,000" maxLength={80} /></label>
        <SelectField label="Notice period" name="notice_period" choices={noticePeriods} />
        <SelectField label="How did you find us?" name="source" choices={referralSources} wide />
        <label className={styles.wide}>Why Outrise Digital?<textarea name="experience" rows={3} maxLength={3000} placeholder="Tell us why you want to join and what you’d bring to the team." /></label>
        <label className={styles.wide}>Upload CV <b>*</b><span className={styles.upload}>
          <Upload size={23} aria-hidden="true" /><strong>{filename || "Click to upload or drag & drop"}</strong><small>PDF, DOC, DOCX · Max 3 MB</small>
          <input name="cv" type="file" accept=".pdf,.doc,.docx" required onChange={e => {
            const file = e.currentTarget.files?.[0];
            const error = file && (file.size > cvLimit || !file.size || !/\.(pdf|docx?)$/i.test(file.name)) ? "Choose a PDF, DOC or DOCX file up to 3 MB." : "";
            e.currentTarget.setCustomValidity(error); setMessage(error); setFilename(file?.name || "");
          }} /></span></label>
        <div hidden><label>Leave empty<input name="trap" tabIndex={-1} autoComplete="off" /></label></div>
        <label className={styles.consent}><input type="checkbox" name="consent" required /> I agree to Outrise reviewing my application. <Link href="/privacy-policy">Privacy policy</Link></label>
        {message && <p className={styles.error} role="alert">{message}</p>}
        <button type="submit" className={styles.submit} disabled={status === "sending"}>{status === "sending" ? "Submitting…" : "Submit application"}</button>
        <p className={styles.note}>Shortlisted candidates will be contacted for the next stage.</p>
      </form>}
  </section>;
}
