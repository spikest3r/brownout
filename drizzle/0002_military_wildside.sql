CREATE TABLE `players` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`name_key` text NOT NULL,
	`created_at` integer NOT NULL,
	`renamed_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `players_name_key_unique` ON `players` (`name_key`);--> statement-breakpoint
CREATE TABLE `scores` (
	`player_id` text NOT NULL,
	`day` text NOT NULL,
	`score` integer NOT NULL,
	`created_at` integer NOT NULL,
	PRIMARY KEY(`player_id`, `day`)
);
--> statement-breakpoint
CREATE INDEX `scores_day_score` ON `scores` (`day`,`score`);