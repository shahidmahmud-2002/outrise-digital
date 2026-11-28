import { index, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const jobApplications = sqliteTable("job_applications", {
  id: text("id").primaryKey(),
  role: text("role").notNull(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  experience: text("experience").notNull(),
  resume: text("resume").notNull(),
  phone: text("phone"),
  role_level: text("role_level"),
  experience_level: text("experience_level"),
  expected_salary: text("expected_salary"),
  notice_period: text("notice_period"),
  source: text("source"),
  cv_key: text("cv_key"),
  createdAt: text("created_at").notNull(),
}, table => [index("applications_by_date").on(table.createdAt, table.id)]);
