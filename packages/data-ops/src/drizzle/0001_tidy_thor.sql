ALTER TABLE `auth_invitation` RENAME TO `invitation`;--> statement-breakpoint
ALTER TABLE `auth_member` RENAME TO `member`;--> statement-breakpoint
ALTER TABLE `auth_organization` RENAME TO `organization`;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_invitation` (
	`id` text PRIMARY KEY NOT NULL,
	`organization_id` text NOT NULL,
	`email` text NOT NULL,
	`role` text,
	`status` text DEFAULT 'pending' NOT NULL,
	`expires_at` integer NOT NULL,
	`inviter_id` text NOT NULL,
	FOREIGN KEY (`organization_id`) REFERENCES `organization`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`inviter_id`) REFERENCES `auth_user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_invitation`("id", "organization_id", "email", "role", "status", "expires_at", "inviter_id") SELECT "id", "organization_id", "email", "role", "status", "expires_at", "inviter_id" FROM `invitation`;--> statement-breakpoint
DROP TABLE `invitation`;--> statement-breakpoint
ALTER TABLE `__new_invitation` RENAME TO `invitation`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE TABLE `__new_member` (
	`id` text PRIMARY KEY NOT NULL,
	`organization_id` text NOT NULL,
	`user_id` text NOT NULL,
	`role` text DEFAULT 'member' NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`organization_id`) REFERENCES `organization`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `auth_user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_member`("id", "organization_id", "user_id", "role", "created_at") SELECT "id", "organization_id", "user_id", "role", "created_at" FROM `member`;--> statement-breakpoint
DROP TABLE `member`;--> statement-breakpoint
ALTER TABLE `__new_member` RENAME TO `member`;--> statement-breakpoint
DROP INDEX `auth_organization_slug_unique`;--> statement-breakpoint
CREATE UNIQUE INDEX `organization_slug_unique` ON `organization` (`slug`);--> statement-breakpoint
CREATE TABLE `__new_images` (
	`id` text PRIMARY KEY NOT NULL,
	`cf_image_id` text NOT NULL,
	`name` text NOT NULL,
	`expires_at` integer,
	`organization_id` text NOT NULL,
	`uploaded_by` text NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`organization_id`) REFERENCES `organization`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`uploaded_by`) REFERENCES `auth_user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_images`("id", "cf_image_id", "name", "expires_at", "organization_id", "uploaded_by", "created_at", "updated_at") SELECT "id", "cf_image_id", "name", "expires_at", "organization_id", "uploaded_by", "created_at", "updated_at" FROM `images`;--> statement-breakpoint
DROP TABLE `images`;--> statement-breakpoint
ALTER TABLE `__new_images` RENAME TO `images`;--> statement-breakpoint
CREATE UNIQUE INDEX `images_cf_image_id_unique` ON `images` (`cf_image_id`);--> statement-breakpoint
CREATE INDEX `cf_image_id_idx` ON `images` (`cf_image_id`);--> statement-breakpoint
CREATE INDEX `images_organization_id_idx` ON `images` (`organization_id`);--> statement-breakpoint
CREATE INDEX `images_uploaded_by_idx` ON `images` (`uploaded_by`);--> statement-breakpoint
CREATE TABLE `__new_playlists` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`duration_per_image` integer NOT NULL,
	`organization_id` text NOT NULL,
	`created_by` text NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`organization_id`) REFERENCES `organization`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`created_by`) REFERENCES `auth_user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_playlists`("id", "name", "duration_per_image", "organization_id", "created_by", "created_at", "updated_at") SELECT "id", "name", "duration_per_image", "organization_id", "created_by", "created_at", "updated_at" FROM `playlists`;--> statement-breakpoint
DROP TABLE `playlists`;--> statement-breakpoint
ALTER TABLE `__new_playlists` RENAME TO `playlists`;--> statement-breakpoint
CREATE INDEX `playlists_organization_id_idx` ON `playlists` (`organization_id`);--> statement-breakpoint
CREATE INDEX `playlists_created_by_idx` ON `playlists` (`created_by`);--> statement-breakpoint
CREATE TABLE `__new_screens` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`identifier` text NOT NULL,
	`organization_id` text NOT NULL,
	`status` text DEFAULT 'offline' NOT NULL,
	`last_seen_at` integer,
	`current_playlist_id` text,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`organization_id`) REFERENCES `organization`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`current_playlist_id`) REFERENCES `playlists`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
INSERT INTO `__new_screens`("id", "name", "identifier", "organization_id", "status", "last_seen_at", "current_playlist_id", "created_at", "updated_at") SELECT "id", "name", "identifier", "organization_id", "status", "last_seen_at", "current_playlist_id", "created_at", "updated_at" FROM `screens`;--> statement-breakpoint
DROP TABLE `screens`;--> statement-breakpoint
ALTER TABLE `__new_screens` RENAME TO `screens`;--> statement-breakpoint
CREATE UNIQUE INDEX `screens_identifier_unique` ON `screens` (`identifier`);--> statement-breakpoint
CREATE INDEX `screens_identifier_idx` ON `screens` (`identifier`);--> statement-breakpoint
CREATE INDEX `screens_organization_id_idx` ON `screens` (`organization_id`);--> statement-breakpoint
CREATE INDEX `screens_status_idx` ON `screens` (`status`);--> statement-breakpoint
CREATE INDEX `screens_current_playlist_id_idx` ON `screens` (`current_playlist_id`);