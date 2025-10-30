CREATE TABLE `images` (
	`id` text PRIMARY KEY NOT NULL,
	`cf_image_id` text NOT NULL,
	`name` text NOT NULL,
	`expires_at` integer,
	`uploaded_by` text NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`uploaded_by`) REFERENCES `auth_user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `images_cf_image_id_unique` ON `images` (`cf_image_id`);--> statement-breakpoint
CREATE INDEX `cf_image_id_idx` ON `images` (`cf_image_id`);--> statement-breakpoint
CREATE INDEX `images_uploaded_by_idx` ON `images` (`uploaded_by`);--> statement-breakpoint
CREATE TABLE `playlist_images` (
	`id` text PRIMARY KEY NOT NULL,
	`playlist_id` text NOT NULL,
	`image_id` text NOT NULL,
	`position` integer NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`playlist_id`) REFERENCES `playlists`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`image_id`) REFERENCES `images`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `playlist_images_playlist_id_idx` ON `playlist_images` (`playlist_id`);--> statement-breakpoint
CREATE INDEX `playlist_images_image_id_idx` ON `playlist_images` (`image_id`);--> statement-breakpoint
CREATE INDEX `playlist_image_unique` ON `playlist_images` (`playlist_id`,`image_id`);--> statement-breakpoint
CREATE INDEX `playlist_position_unique` ON `playlist_images` (`playlist_id`,`position`);--> statement-breakpoint
CREATE TABLE `playlists` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`duration_per_image` integer NOT NULL,
	`created_by` text NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`created_by`) REFERENCES `auth_user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `playlists_created_by_idx` ON `playlists` (`created_by`);--> statement-breakpoint
CREATE TABLE `screens` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`identifier` text NOT NULL,
	`status` text DEFAULT 'offline' NOT NULL,
	`last_seen_at` integer,
	`current_playlist_id` text,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`current_playlist_id`) REFERENCES `playlists`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `screens_identifier_unique` ON `screens` (`identifier`);--> statement-breakpoint
CREATE INDEX `screens_identifier_idx` ON `screens` (`identifier`);--> statement-breakpoint
CREATE INDEX `screens_status_idx` ON `screens` (`status`);--> statement-breakpoint
CREATE INDEX `screens_current_playlist_id_idx` ON `screens` (`current_playlist_id`);