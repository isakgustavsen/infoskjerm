import { sql } from "drizzle-orm";
import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";
import { auth_user, organization } from "./auth-schema";

// Images table - stores metadata for Cloudflare Images
export const images = sqliteTable("images", {
    id: text("id").primaryKey(),
    cfImageId: text("cf_image_id").notNull().unique(),
    name: text("name").notNull(),
    orientation: text("orientation", { enum: ["portrait", "landscape"] }).default("portrait").notNull(),
    expiresAt: integer("expires_at", { mode: "timestamp_ms" }),
    organizationId: text("organization_id")
        .notNull()
        .references(() => organization.id, { onDelete: "cascade" }),
    uploadedBy: text("uploaded_by")
        .notNull()
        .references(() => auth_user.id, { onDelete: "cascade" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
        .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
        .notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
        .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
        .$onUpdate(() => new Date())
        .notNull(),
}, (table) => ({
    cfImageIdIdx: index("cf_image_id_idx").on(table.cfImageId),
    organizationIdIdx: index("images_organization_id_idx").on(table.organizationId),
    uploadedByIdx: index("images_uploaded_by_idx").on(table.uploadedBy),
}));

// Playlists table - collections of images with global duration settings
export const playlists = sqliteTable("playlists", {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    durationPerImage: integer("duration_per_image").notNull(), // seconds
    orientation: text("orientation", { enum: ["portrait", "landscape"] }).default("portrait").notNull(),
    organizationId: text("organization_id")
        .notNull()
        .references(() => organization.id, { onDelete: "cascade" }),
    createdBy: text("created_by")
        .notNull()
        .references(() => auth_user.id, { onDelete: "cascade" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
        .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
        .notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
        .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
        .$onUpdate(() => new Date())
        .notNull(),
}, (table) => ({
    organizationIdIdx: index("playlists_organization_id_idx").on(table.organizationId),
    createdByIdx: index("playlists_created_by_idx").on(table.createdBy),
}));

// Playlist Images junction table - links images to playlists with ordering
export const playlistImages = sqliteTable("playlist_images", {
    id: text("id").primaryKey(),
    playlistId: text("playlist_id")
        .notNull()
        .references(() => playlists.id, { onDelete: "cascade" }),
    imageId: text("image_id")
        .notNull()
        .references(() => images.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
        .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
        .notNull(),
}, (table) => ({
    playlistIdIdx: index("playlist_images_playlist_id_idx").on(table.playlistId),
    imageIdIdx: index("playlist_images_image_id_idx").on(table.imageId),
    playlistImageUnique: index("playlist_image_unique").on(table.playlistId, table.imageId),
    playlistPositionUnique: index("playlist_position_unique").on(table.playlistId, table.position),
}));

// Screens table - tracks connected screens with status
export const screens = sqliteTable("screens", {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    identifier: text("identifier").notNull().unique(),
    orientation: text("orientation", { enum: ["portrait", "landscape"] }).default("portrait").notNull(),
    organizationId: text("organization_id")
        .notNull()
        .references(() => organization.id, { onDelete: "cascade" }),
    status: text("status", { enum: ["online", "offline"] }).default("offline").notNull(),
    lastSeenAt: integer("last_seen_at", { mode: "timestamp_ms" }),
    currentPlaylistId: text("current_playlist_id")
        .references(() => playlists.id, { onDelete: "set null" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
        .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
        .notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
        .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
        .$onUpdate(() => new Date())
        .notNull(),
}, (table) => ({
    identifierIdx: index("screens_identifier_idx").on(table.identifier),
    organizationIdIdx: index("screens_organization_id_idx").on(table.organizationId),
    statusIdx: index("screens_status_idx").on(table.status),
    currentPlaylistIdIdx: index("screens_current_playlist_id_idx").on(table.currentPlaylistId),
}));

// TypeScript types for use throughout the application
export type Image = typeof images.$inferSelect;
export type InsertImage = typeof images.$inferInsert;
export type SelectImage = typeof images.$inferSelect;

export type Playlist = typeof playlists.$inferSelect;
export type InsertPlaylist = typeof playlists.$inferInsert;
export type SelectPlaylist = typeof playlists.$inferSelect;

export type PlaylistImage = typeof playlistImages.$inferSelect;
export type InsertPlaylistImage = typeof playlistImages.$inferInsert;
export type SelectPlaylistImage = typeof playlistImages.$inferSelect;

export type Screen = typeof screens.$inferSelect;
export type InsertScreen = typeof screens.$inferInsert;
export type SelectScreen = typeof screens.$inferSelect;

