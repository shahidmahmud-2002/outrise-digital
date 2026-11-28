CREATE TABLE `job_applications` (
	`id` text PRIMARY KEY NOT NULL,
	`role` text NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`experience` text NOT NULL,
	`resume` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `applications_by_date` ON `job_applications` (`created_at`,`id`);