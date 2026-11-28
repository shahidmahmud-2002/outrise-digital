import "server-only";
import { Resend } from "resend";
import type { LeadInput } from "@/lib/validation";

export async function notifyLead(input: LeadInput, id: string, businessName: string, adminLink?: string) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  const recipient = process.env.LEAD_NOTIFICATION_EMAIL;
  if (!key || !from) return;

  const studio = new Resend(key);
  const consultation = input.mode === "consultation";
  const subject = consultation ? "Strategy call request received" : "Your request was received";
  const prospect = studio.emails.send({
    from, to: input.email, subject: `${subject} | ${businessName}`,
    text: `Hi ${input.full_name},\n\nThanks for reaching out to ${businessName}. ${consultation ? "We’ll review your request and contact you to agree on an appointment time." : "We’ll review your business details and contact you about the next step."}\n\nReference: ${id}\n\n${businessName}`,
  }, { idempotencyKey: `prospect-${id}` });
  const tasks = [prospect];
  if (recipient) tasks.push(studio.emails.send({
    from, to: recipient, subject: consultation ? "New strategy call request" : "New website inquiry",
    text: `A request is ready for review.\n\nReference: ${id}\nType: ${input.mode}\n${adminLink ? `\nReview in the dashboard: ${adminLink}` : ""}`,
  }, { idempotencyKey: `admin-${id}` }));
  const results = await Promise.allSettled(tasks);
  if (results.some(result => result.status === "rejected" || result.value.error)) {
    console.error("Transactional email delivery failed", { id });
  }
}
