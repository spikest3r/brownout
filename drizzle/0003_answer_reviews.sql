CREATE TABLE `answer_reviews` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`prompt` text NOT NULL,
	`category` text NOT NULL,
	`guess` text NOT NULL,
	`attempts` integer DEFAULT 1 NOT NULL,
	`last_seen` integer NOT NULL,
	`day` text NOT NULL,
	`slot` integer NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`canonical` text,
	`tier` integer,
	`approved_key` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `review_guess` ON `answer_reviews` (`prompt`,`guess`);--> statement-breakpoint
CREATE UNIQUE INDEX `review_approval` ON `answer_reviews` (`prompt`,`approved_key`);--> statement-breakpoint
CREATE INDEX `review_queue` ON `answer_reviews` (`status`,`attempts`,`last_seen`);