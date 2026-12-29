CREATE TABLE `match_activity` (
	`run` text PRIMARY KEY NOT NULL,
	`started` text,
	`starter` text,
	`finished` text,
	`finisher` text
);
--> statement-breakpoint
CREATE INDEX `match_activity_started` ON `match_activity` (`started`);--> statement-breakpoint
CREATE INDEX `match_activity_finished` ON `match_activity` (`finished`);