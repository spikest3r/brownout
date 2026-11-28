CREATE TABLE `questions` (
	`key` text PRIMARY KEY NOT NULL,
	`day` text NOT NULL,
	`slot` integer NOT NULL,
	`draft` text NOT NULL,
	`published` text,
	`revision` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `runs` (
	`id` text PRIMARY KEY NOT NULL,
	`day` text NOT NULL,
	`deck` text NOT NULL,
	`results` text NOT NULL,
	`version` integer NOT NULL
);
