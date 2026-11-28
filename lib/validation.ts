import { z } from "zod";
import { budgets, industries } from "@/lib/content";

export const slugSchema = z.string().max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens.");
export const shortText = (max: number, min = 1) => z.string().trim().min(min, min <= 2 ? "Enter a value." : `Enter at least ${min} characters.`).max(max);
export const urlSchema = z.string().trim().max(500).refine(value => {
  if (!value) return true;
  try {
    const url = new URL(value);
    return /^https?:$/.test(url.protocol) && !!url.hostname.includes(".") && !url.username && !url.password;
  } catch {
    return false;
  }
}, "Enter a complete URL starting with https://.");

const phoneSchema = z.string().trim().min(7, "Enter a phone number.").max(32).refine(value => /^[+\d().\s-]+$/.test(value) && value.replace(/\D/g, "").length >= 7 && value.replace(/\D/g, "").length <= 15, "Enter a valid phone number.");

export const formSchema = z.object({
  full_name: shortText(100, 2),
  business_name: shortText(160, 2),
  phone: phoneSchema,
  email: z.string().trim().max(254).pipe(z.email("Enter a valid email address.")),
  website_url: urlSchema,
  facebook_url: urlSchema,
  industry: z.enum([...industries, "Other"], { error: "Select your industry." }),
  services: z.array(slugSchema).min(1, "Select at least one service.").max(20).refine(value => new Set(value).size === value.length, "Select each service once."),
  budget: z.enum(budgets, { error: "Select your monthly ad budget." }),
  challenge: shortText(1500, 10),
  message: shortText(2000, 0),
  consent: z.boolean().refine(Boolean, "Consent is required to send your request."),
  trap: z.string().max(200),
  preferred_date: z.string().trim().max(10),
  preferred_time: z.string().trim().max(5),
  mode: z.enum(["audit", "contact", "service", "consultation"]),
}).superRefine((value, ctx) => {
  if (value.mode !== "consultation") return;
  const date = value.preferred_date;
  const time = value.preferred_time;
  const parsed = new Date(`${date}T00:00:00Z`);
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
  if (!validDate) ctx.addIssue({ code: "custom", path: ["preferred_date"], message: "Choose a valid date." });
  const validTime = /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
  if (!validTime) ctx.addIssue({ code: "custom", path: ["preferred_time"], message: "Choose a valid time." });
  if (validDate && validTime) {
    // Bangladesh Standard Time is UTC+06:00.
    const selected = Date.parse(`${date}T${time}:00+06:00`);
    if (selected <= Date.now() || selected > Date.now() + 366 * 86_400_000) {
      ctx.addIssue({ code: "custom", path: ["preferred_date"], message: "Choose a future date within the next year." });
    }
  }
});

export type LeadInput = z.input<typeof formSchema>;
export const requestSchema = formSchema.and(z.object({
  request_key: z.uuid(),
  source: z.string().max(200).regex(/^\/(?:contact|book-consultation|services\/[a-z0-9-]+)?$/),
}));
