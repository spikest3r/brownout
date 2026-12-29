-- Existing scores belong to the mixed match. The generated copy step read a "league" column
-- that the old table does not have, so it names the value instead.
CREATE TABLE `__new_scores` (
	`player_id` text NOT NULL,
	`day` text NOT NULL,
	`league` text DEFAULT 'all' NOT NULL,
	`score` integer NOT NULL,
	`created_at` integer NOT NULL,
	PRIMARY KEY(`player_id`, `day`, `league`)
);
--> statement-breakpoint
INSERT INTO `__new_scores`("player_id", "day", "league", "score", "created_at") SELECT "player_id", "day", 'all', "score", "created_at" FROM `scores`;--> statement-breakpoint
DROP TABLE `scores`;--> statement-breakpoint
ALTER TABLE `__new_scores` RENAME TO `scores`;--> statement-breakpoint
CREATE INDEX `scores_day_score` ON `scores` (`day`,`league`,`score`);