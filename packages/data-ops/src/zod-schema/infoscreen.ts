import { z } from "zod";

// Image validation schemas
export const insertImageSchema = z.object({
    name: z.string().min(1, "Image name is required").max(255, "Image name too long"),
    cfImageId: z.string().min(1, "Cloudflare Image ID is required"),
    expiresAt: z.date().optional().nullable(),
    organizationId: z.string().min(1, "Organization ID is required"),
    uploadedBy: z.string().min(1, "Uploaded by user ID is required"),
});

export const updateImageSchema = insertImageSchema.partial().extend({
    id: z.string().min(1, "Image ID is required"),
});

export const imageQuerySchema = z.object({
    id: z.string().optional(),
    cfImageId: z.string().optional(),
    organizationId: z.string().optional(),
    uploadedBy: z.string().optional(),
    includeExpired: z.boolean().optional().default(false),
});

// Playlist validation schemas
export const insertPlaylistSchema = z.object({
    name: z.string().min(1, "Playlist name is required").max(255, "Playlist name too long"),
    durationPerImage: z.number().int().positive("Duration must be positive").min(1, "Duration must be at least 1 second"),
    organizationId: z.string().min(1, "Organization ID is required"),
    createdBy: z.string().min(1, "Created by user ID is required"),
});

export const updatePlaylistSchema = insertPlaylistSchema.partial().extend({
    id: z.string().min(1, "Playlist ID is required"),
});

export const playlistQuerySchema = z.object({
    id: z.string().optional(),
    organizationId: z.string().optional(),
    createdBy: z.string().optional(),
    name: z.string().optional(),
});

// Playlist Image validation schemas
export const insertPlaylistImageSchema = z.object({
    playlistId: z.string().min(1, "Playlist ID is required"),
    imageId: z.string().min(1, "Image ID is required"),
    position: z.number().int().nonnegative("Position must be non-negative"),
});

export const updatePlaylistImageSchema = z.object({
    id: z.string().min(1, "Playlist Image ID is required"),
    position: z.number().int().nonnegative("Position must be non-negative").optional(),
});

export const playlistImageQuerySchema = z.object({
    playlistId: z.string().optional(),
    imageId: z.string().optional(),
});

// Screen validation schemas
export const insertScreenSchema = z.object({
    name: z.string().min(1, "Screen name is required").max(255, "Screen name too long"),
    identifier: z.string().min(1, "Screen identifier is required").max(255, "Identifier too long"),
    organizationId: z.string().min(1, "Organization ID is required"),
});

export const updateScreenSchema = z.object({
    id: z.string().min(1, "Screen ID is required"),
    name: z.string().min(1, "Screen name is required").max(255, "Screen name too long").optional(),
    status: z.enum(["online", "offline"]).optional(),
    lastSeenAt: z.date().optional().nullable(),
    currentPlaylistId: z.string().optional().nullable(),
});

export const screenQuerySchema = z.object({
    id: z.string().optional(),
    organizationId: z.string().optional(),
    identifier: z.string().optional(),
    status: z.enum(["online", "offline"]).optional(),
});

// Assign playlist to screen schema
export const assignPlaylistToScreenSchema = z.object({
    screenId: z.string().min(1, "Screen ID is required"),
    playlistId: z.string().nullable(),
});

// Cloudflare Images URL builder schema
export const cfImagesUrlSchema = z.object({
    accountHash: z.string().min(1, "Account hash is required"),
    imageId: z.string().min(1, "Image ID is required"),
    variant: z.string().min(1, "Variant is required").default("public"),
});

// Types derived from schemas
export type InsertImage = z.infer<typeof insertImageSchema>;
export type UpdateImage = z.infer<typeof updateImageSchema>;
export type ImageQuery = z.infer<typeof imageQuerySchema>;

export type InsertPlaylist = z.infer<typeof insertPlaylistSchema>;
export type UpdatePlaylist = z.infer<typeof updatePlaylistSchema>;
export type PlaylistQuery = z.infer<typeof playlistQuerySchema>;

export type InsertPlaylistImage = z.infer<typeof insertPlaylistImageSchema>;
export type UpdatePlaylistImage = z.infer<typeof updatePlaylistImageSchema>;
export type PlaylistImageQuery = z.infer<typeof playlistImageQuerySchema>;

export type InsertScreen = z.infer<typeof insertScreenSchema>;
export type UpdateScreen = z.infer<typeof updateScreenSchema>;
export type ScreenQuery = z.infer<typeof screenQuerySchema>;

export type AssignPlaylistToScreen = z.infer<typeof assignPlaylistToScreenSchema>;
export type CfImagesUrl = z.infer<typeof cfImagesUrlSchema>;

