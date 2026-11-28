import Link from "next/link";
import { businessTimeZone } from "@/lib/content";
import type { ReactNode } from "react";

export function AdminHeading({ title, intro, children }: { title: string; intro?: string; children?: ReactNode }) {
  return <div className="admin-heading"><div><h1>{title}</h1>{intro && <p>{intro}</p>}</div>{children && <div className="admin-heading-actions">{children}</div>}</div>;
}

export function AdminPanel({ children, title }: { children: ReactNode; title?: string }) {
  return <section className="admin-panel">{title && <h2>{title}</h2>}{children}</section>;
}

export function AdminTable({ headers, rows, empty }: { headers: string[]; rows: ReactNode[][]; empty: string }) {
  if (!rows.length) return <p className="admin-empty">{empty}</p>;
  return <div className="admin-table-wrap"><table className="admin-table">
    <thead><tr>{headers.map(heading => <th scope="col" key={heading}>{heading}</th>)}</tr></thead>
    <tbody>{rows.map((row, index) => <tr key={index}>{row.map((item, cell) => <td key={cell}>{item}</td>)}</tr>)}</tbody>
  </table></div>;
}

export function AdminLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className="admin-link">{children}</Link>;
}

export function Badge({ children }: { children: ReactNode }) {
  return <span className="admin-badge">{children}</span>;
}

export function adminDate(value: string | null) {
  return value ? new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: businessTimeZone }).format(new Date(value)) : "—";
}

export function appointmentFields(value: string | null) {
  if (!value) return { date: "", time: "" };
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: businessTimeZone,
  }).formatToParts(new Date(value));
  const part = (type: string) => parts.find(item => item.type === type)?.value ?? "";
  return { date: `${part("year")}-${part("month")}-${part("day")}`, time: `${part("hour")}:${part("minute")}` };
}

export function EditInput({ name, label, value = "", required = false, type = "text", readOnly = false, max = 500 }: {
  name: string; label: string; value?: string | number; required?: boolean; type?: string; readOnly?: boolean; max?: number;
}) {
  return <label>{label}<input name={name} type={type} defaultValue={value} required={required} readOnly={readOnly} maxLength={max} /></label>;
}

export function EditArea({ name, label, value = "", rows = 4, required = false, readOnly = false, max = 6000 }: {
  name: string; label: string; value?: string; rows?: number; required?: boolean; readOnly?: boolean; max?: number;
}) {
  return <label>{label}<textarea name={name} rows={rows} defaultValue={value} required={required} readOnly={readOnly} maxLength={max} /></label>;
}

export function EditCheck({ name, label, checked = false, required = false }: { name: string; label: string; checked?: boolean; required?: boolean }) {
  return <label className="admin-check"><input type="checkbox" name={name} defaultChecked={checked} required={required} />{label}</label>;
}

export function EditSelect({ name, label, value = "", options, required = false }: {
  name: string; label: string; value?: string; options: readonly (readonly [string, string])[]; required?: boolean;
}) {
  return <label>{label}<select name={name} defaultValue={value} required={required}>{options.map(([id, text]) => <option value={id} key={id}>{text}</option>)}</select></label>;
}

export function Revision({ value }: { value?: string }) {
  return value ? <input type="hidden" name="revision" value={value} /> : null;
}
