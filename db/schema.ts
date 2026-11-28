import { index, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const jobApplications = sqliteTable("job_applications", {
  id: text("id").primaryKey(),
  role: text("role").notNull(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  experience: text("experience").notNull(),
  resume: text("resume").notNull(),
  createdAt: text("created_at").notNull(),
}, table => [index("applications_by_date").on(table.createdAt, table.id)]);
