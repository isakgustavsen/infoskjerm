import { eq, desc, asc, and, sql } from "drizzle-orm";
import { getDb } from "@/database/setup";
import { playlists, playlistImages, images } from "@/drizzle/infoscreen-schema";
import type { InsertPlaylist, InsertPlaylistImage } from "@/drizzle/infoscreen-schema";

// Generate unique ID helper
function generateId(prefix: string): string {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

// ===== Playlist CRUD Operations =====

/**
 * Create a new playlist
 */
export async function createPlaylist(data: Omit<InsertPlaylist, "id">) {
    const db = getDb();
    const id = generateId("playlist");

    await db.insert(playlists).values({
        id,
        ...data,
    });

    return getPlaylistById(id, data.organizationId);
}

/**
 * Get a playlist by ID
 */
export async function getPlaylistById(id: string, organizationId: string) {
    const db = getDb();

    const whereClause: any = and(eq(playlists.id, id), eq(playlists.organizationId, organizationId));
    const playlist = await db
        .select()
        .from(playlists)
        .where(whereClause)
        .get();

    return playlist;
}

/**
 * Get a playlist with all its images (ordered by position)
 */
export async function getPlaylistWithImages(playlistId: string, organizationId: string) {
    const db = getDb();

    const playlist = await getPlaylistById(playlistId, organizationId);
    if (!playlist) {
        return null;
    }

    const playlistWithImages = await db
        .select({
            playlistImage: playlistImages,
            image: images,
        })
        .from(playlistImages)
        .innerJoin(images, eq(playlistImages.imageId, images.id))
        .where(eq(playlistImages.playlistId, playlistId))
        .orderBy(asc(playlistImages.position))
        .all();

    return {
        ...playlist,
        images: playlistWithImages.map(row => ({
            ...row.image,
            position: row.playlistImage.position,
            playlistImageId: row.playlistImage.id,
        })),
    };
}

/**
 * List all playlists with optional filtering
 */
export async function listPlaylists(options: {
    organizationId: string;
    createdBy?: string;
    orientation?: "portrait" | "landscape";
    limit?: number;
    offset?: number;
    orderBy?: "name" | "createdAt" | "updatedAt";
    orderDirection?: "asc" | "desc";
}) {
    const db = getDb();

    let query = db.select().from(playlists);

    // Apply filters
    const conditions = [eq(playlists.organizationId, options.organizationId)];
    if (options?.createdBy) {
        conditions.push(eq(playlists.createdBy, options.createdBy));
    }
    if (options?.orientation) {
        conditions.push(eq(playlists.orientation, options.orientation));
    }

    if (conditions.length > 0) {
        query = query.where(conditions.length === 1 ? conditions[0] : and(...conditions)) as any;
    }

    // Apply ordering
    const orderColumn = options?.orderBy === "name"
        ? playlists.name
        : options?.orderBy === "updatedAt"
            ? playlists.updatedAt
            : playlists.createdAt;

    const orderFn = options?.orderDirection === "asc" ? asc : desc;
    query = query.orderBy(orderFn(orderColumn)) as any;

    // Apply pagination
    if (options?.limit) {
        query = query.limit(options.limit) as any;
    }
    if (options?.offset) {
        query = query.offset(options.offset) as any;
    }

    return query.all();
}

/**
 * Update a playlist
 */
export async function updatePlaylist(
    id: string,
    data: Partial<Omit<InsertPlaylist, "id" | "createdBy" | "organizationId">>,
    organizationId: string
) {
    const db = getDb();

    await db
        .update(playlists)
        .set(data)
        .where(eq(playlists.id, id));

    return getPlaylistById(id, organizationId);
}

/**
 * Delete a playlist (cascade deletes playlist_images)
 */
export async function deletePlaylist(id: string, organizationId: string) {
    const db = getDb();

    await db.delete(playlists).where(and(eq(playlists.id, id), eq(playlists.organizationId, organizationId)));

    return { success: true, id };
}

// ===== Playlist Images Operations =====   

/**
 * Add an image to a playlist at a specific position
 */
export async function addImageToPlaylist(data: {
    playlistId: string;
    imageId: string;
    position?: number;
}) {
    const db = getDb();
    const id = generateId("pl_img");

    // If no position provided, append to end
    let position = data.position;
    if (position === undefined) {
        const lastImage = await db
            .select({ position: playlistImages.position })
            .from(playlistImages)
            .where(eq(playlistImages.playlistId, data.playlistId))
            .orderBy(desc(playlistImages.position))
            .get();

        position = lastImage ? lastImage.position + 1 : 0;
    }

    await db.insert(playlistImages).values({
        id,
        playlistId: data.playlistId,
        imageId: data.imageId,
        position,
    });

    return db
        .select()
        .from(playlistImages)
        .where(eq(playlistImages.id, id))
        .get();
}

/**
 * Add multiple images to a playlist
 */
export async function addImagesToPlaylist(data: {
    playlistId: string;
    imageIds: string[];
}) {
    const db = getDb();

    // Get the current max position
    const lastImage = await db
        .select({ position: playlistImages.position })
        .from(playlistImages)
        .where(eq(playlistImages.playlistId, data.playlistId))
        .orderBy(desc(playlistImages.position))
        .get();

    let startPosition = lastImage ? lastImage.position + 1 : 0;

    // Insert all images
    const values = data.imageIds.map((imageId, index) => ({
        id: generateId("pl_img"),
        playlistId: data.playlistId,
        imageId,
        position: startPosition + index,
    }));

    await db.insert(playlistImages).values(values);

    return { success: true, count: values.length };
}

/**
 * Remove an image from a playlist
 */
export async function removeImageFromPlaylist(playlistImageId: string) {
    const db = getDb();

    // Get the image to be deleted to reorder remaining images
    const imageToDelete = await db
        .select()
        .from(playlistImages)
        .where(eq(playlistImages.id, playlistImageId))
        .get();

    if (!imageToDelete) {
        return { success: false, error: "Playlist image not found" };
    }

    // Delete the image
    await db.delete(playlistImages).where(eq(playlistImages.id, playlistImageId));

    // Reorder remaining images in the playlist
    const remainingImages = await db
        .select()
        .from(playlistImages)
        .where(
            and(
                eq(playlistImages.playlistId, imageToDelete.playlistId),
                sql`${playlistImages.position} > ${imageToDelete.position}`
            )
        )
        .all();

    // Update positions to fill the gap
    for (const img of remainingImages) {
        await db
            .update(playlistImages)
            .set({ position: img.position - 1 })
            .where(eq(playlistImages.id, img.id));
    }

    return { success: true, id: playlistImageId };
}

/**
 * Reorder an image within a playlist
 */
export async function reorderPlaylistImage(data: {
    playlistImageId: string;
    newPosition: number;
}) {
    const db = getDb();

    const image = await db
        .select()
        .from(playlistImages)
        .where(eq(playlistImages.id, data.playlistImageId))
        .get();

    if (!image) {
        return { success: false, error: "Playlist image not found" };
    }

    const oldPosition = image.position;
    const newPosition = data.newPosition;

    if (oldPosition === newPosition) {
        return { success: true, noChange: true };
    }

    // Get all images in the playlist
    const allImages = await db
        .select()
        .from(playlistImages)
        .where(eq(playlistImages.playlistId, image.playlistId))
        .orderBy(asc(playlistImages.position))
        .all();

    // Reorder logic
    if (oldPosition < newPosition) {
        // Moving down: shift images between old and new position up
        for (const img of allImages) {
            if (img.position > oldPosition && img.position <= newPosition) {
                await db
                    .update(playlistImages)
                    .set({ position: img.position - 1 })
                    .where(eq(playlistImages.id, img.id));
            }
        }
    } else {
        // Moving up: shift images between new and old position down
        for (const img of allImages) {
            if (img.position >= newPosition && img.position < oldPosition) {
                await db
                    .update(playlistImages)
                    .set({ position: img.position + 1 })
                    .where(eq(playlistImages.id, img.id));
            }
        }
    }

    // Update the moved image's position
    await db
        .update(playlistImages)
        .set({ position: newPosition })
        .where(eq(playlistImages.id, data.playlistImageId));

    return { success: true, oldPosition, newPosition };
}

/**
 * Get all images in a playlist (ordered by position)
 */
export async function getPlaylistImages(playlistId: string, organizationId: string) {
    const db = getDb();
    // Enforce organization by joining to playlists
    const result = await db
        .select({
            playlistImage: playlistImages,
            image: images,
        })
        .from(playlistImages)
        .innerJoin(images, eq(playlistImages.imageId, images.id))
        .innerJoin(playlists, eq(playlistImages.playlistId, playlists.id))
        .where(and(eq(playlistImages.playlistId, playlistId), eq(playlists.organizationId, organizationId)))
        .orderBy(asc(playlistImages.position))
        .all();

    return result.map(row => ({
        ...row.image,
        position: row.playlistImage.position,
        playlistImageId: row.playlistImage.id,
    }));
}

/**
 * Get playlists count by user
 */
export async function getPlaylistsCountByUser(userId: string, organizationId: string) {
    const db = getDb();

    const whereClause: any = and(eq(playlists.createdBy, userId), eq(playlists.organizationId, organizationId));
    const result = await db
        .select({ count: sql<number>`count(*)` })
        .from(playlists)
        .where(whereClause)
        .get();

    return result?.count ?? 0;
}

/**
 * Get total image count in a playlist
 */
export async function getPlaylistImageCount(playlistId: string, organizationId: string) {
    const db = getDb();

    // Enforce organization by joining to playlists
    const result = await db
        .select({ count: sql<number>`count(*)` })
        .from(playlistImages)
        .innerJoin(playlists, eq(playlistImages.playlistId, playlists.id))
        .where(and(eq(playlistImages.playlistId, playlistId), eq(playlists.organizationId, organizationId)))
        .get();

    return result?.count ?? 0;
}

