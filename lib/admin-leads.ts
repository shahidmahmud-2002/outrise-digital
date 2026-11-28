import "server-only";
import { statuses } from "@/lib/content";

export function leadFilters(query: URLSearchParams) {
  const q = (query.get("q") ?? "").normalize("NFKC").replace(/[^\p{L}\p{N}@. +\-]/gu, "").trim().slice(0, 100);
  const status = statuses.find(value => value === query.get("status")) ?? "";
  return { q, status };
}

export function leadSearch(q: string) {
  return ["full_name", "business_name", "email", "phone"].map(column => `${column}.ilike.%${q}%`).join(",");
}
