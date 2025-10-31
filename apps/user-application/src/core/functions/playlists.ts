import { createServerFn } from "@tanstack/react-start";
import { protectedFunctionMiddleware } from "@/core/middleware/auth";
import { z } from "zod";
import {
    createPlaylist,
    getPlaylistById,
    getPlaylistWithImages,
    listPlaylists,
    updatePlaylist,
    deletePlaylist,
    addImageToPlaylist,
    addImagesToPlaylist,
    removeImageFromPlaylist,
    reorderPlaylistImage,
    getPlaylistImages,
    getPlaylistsCountByUser,
    getPlaylistImageCount,
} from "@repo/data-ops/queries/playlists";

export const baseFunction = createServerFn().middleware([
    protectedFunctionMiddleware,
]);

function requireOrganizationId(ctx: { context: { organizationId?: string } }): string {
    const orgId = ctx.context.organizationId;
    if (!orgId) {
        throw new Error("Organization required");
    }
    return orgId;
}

// ===== Playlist CRUD Functions =====

const CreatePlaylistSchema = z.object({
    name: z.string().min(1).max(255),
    durationPerImage: z.number().int().positive().min(1),
    orientation: z.enum(["portrait", "landscape"]).default("portrait"),
});


export const createPlaylistFn = baseFunction
    .inputValidator((data: z.infer<typeof CreatePlaylistSchema>) =>
        CreatePlaylistSchema.parse(data)
    )
    .handler(async (ctx) => {
        const playlist = await createPlaylist({
            organizationId: ctx.context.organizationId || "",
            name: ctx.data.name,
            durationPerImage: ctx.data.durationPerImage,
            orientation: ctx.data.orientation,
            createdBy: ctx.context.userId,
        } as any);
        return playlist;
    });

const GetPlaylistSchema = z.object({
    id: z.string(),
    withImages: z.boolean().optional().default(false),
});

export const getPlaylistFn = baseFunction
    .inputValidator((data: z.infer<typeof GetPlaylistSchema>) =>
        GetPlaylistSchema.parse(data)
    )
    .handler(async (ctx) => {
        const pl = await getPlaylistById(ctx.data.id, requireOrganizationId(ctx));
        if (!pl || (pl as any).organizationId !== ctx.context.organizationId) {
            throw new Error("Not found");
        }
        if (ctx.data.withImages) {
            return await getPlaylistWithImages(ctx.data.id, requireOrganizationId(ctx));
        }
        return pl;
    });

const ListPlaylistsSchema = z.object({
    limit: z.number().optional(),
    offset: z.number().optional(),
    orderBy: z.enum(["name", "createdAt", "updatedAt"]).optional(),
    orderDirection: z.enum(["asc", "desc"]).optional(),
    myPlaylists: z.boolean().optional().default(false),
});

export const listPlaylistsFn = baseFunction
    .inputValidator((data: z.infer<typeof ListPlaylistsSchema>) =>
        ListPlaylistsSchema.parse(data)
    )
    .handler(async (ctx) => {
        const playlists = await listPlaylists({
            organizationId: requireOrganizationId(ctx),
            limit: ctx.data.limit,
            offset: ctx.data.offset,
            orderBy: ctx.data.orderBy,
            orderDirection: ctx.data.orderDirection,
        });
        return playlists;
    });

const UpdatePlaylistSchema = z.object({
    id: z.string(),
    name: z.string().min(1).max(255).optional(),
    durationPerImage: z.number().int().positive().min(1).optional(),
});

export const updatePlaylistFn = baseFunction
    .inputValidator((data: z.infer<typeof UpdatePlaylistSchema>) =>
        UpdatePlaylistSchema.parse(data)
    )
    .handler(async (ctx) => {
        const { id, ...updateData } = ctx.data;
        const playlist = await updatePlaylist(id, updateData as any, requireOrganizationId(ctx));
        return playlist;
    });

const DeletePlaylistSchema = z.object({
    id: z.string(),
});

export const deletePlaylistFn = baseFunction
    .inputValidator((data: z.infer<typeof DeletePlaylistSchema>) =>
        DeletePlaylistSchema.parse(data)
    )
    .handler(async (ctx) => {
        const pl = await getPlaylistById(ctx.data.id, requireOrganizationId(ctx));
        if (!pl || (pl as any).organizationId !== ctx.context.organizationId) {
            throw new Error("Not found");
        }
        const result = await deletePlaylist(ctx.data.id, requireOrganizationId(ctx));
        return result;
    });

// ===== Playlist Images Functions =====

const AddImageToPlaylistSchema = z.object({
    playlistId: z.string(),
    imageId: z.string(),
    position: z.number().optional(),
});

export const addImageToPlaylistFn = baseFunction
    .inputValidator((data: z.infer<typeof AddImageToPlaylistSchema>) =>
        AddImageToPlaylistSchema.parse(data)
    )
    .handler(async (ctx) => {
        const result = await addImageToPlaylist({
            playlistId: ctx.data.playlistId,
            imageId: ctx.data.imageId,
            position: ctx.data.position,
        });
        return result;
    });

const AddImagesToPlaylistSchema = z.object({
    playlistId: z.string(),
    imageIds: z.array(z.string()).min(1),
});

export const addImagesToPlaylistFn = baseFunction
    .inputValidator((data: z.infer<typeof AddImagesToPlaylistSchema>) =>
        AddImagesToPlaylistSchema.parse(data)
    )
    .handler(async (ctx) => {
        const result = await addImagesToPlaylist({
            playlistId: ctx.data.playlistId,
            imageIds: ctx.data.imageIds,
        });
        return result;
    });

const RemoveImageFromPlaylistSchema = z.object({
    playlistImageId: z.string(),
});

export const removeImageFromPlaylistFn = baseFunction
    .inputValidator((data: z.infer<typeof RemoveImageFromPlaylistSchema>) =>
        RemoveImageFromPlaylistSchema.parse(data)
    )
    .handler(async (ctx) => {
        const result = await removeImageFromPlaylist(ctx.data.playlistImageId);
        return result;
    });

const ReorderPlaylistImageSchema = z.object({
    playlistImageId: z.string(),
    newPosition: z.number().int().nonnegative(),
});

export const reorderPlaylistImageFn = baseFunction
    .inputValidator((data: z.infer<typeof ReorderPlaylistImageSchema>) =>
        ReorderPlaylistImageSchema.parse(data)
    )
    .handler(async (ctx) => {
        const result = await reorderPlaylistImage({
            playlistImageId: ctx.data.playlistImageId,
            newPosition: ctx.data.newPosition,
        });
        return result;
    });

const GetPlaylistImagesSchema = z.object({
    playlistId: z.string(),
});

export const getPlaylistImagesFn = baseFunction
    .inputValidator((data: z.infer<typeof GetPlaylistImagesSchema>) =>
        GetPlaylistImagesSchema.parse(data)
    )
    .handler(async (ctx) => {
        const pl = await getPlaylistById(ctx.data.playlistId, requireOrganizationId(ctx));
        if (!pl || (pl as any).organizationId !== ctx.context.organizationId) {
            throw new Error("Not found");
        }
        const images = await getPlaylistImages(ctx.data.playlistId, requireOrganizationId(ctx));
        return images;
    });

// ===== Utility Functions =====

export const getMyPlaylistsCountFn = baseFunction.handler(async (ctx) => {
    const count = await getPlaylistsCountByUser(ctx.context.userId, ctx.context.organizationId!);
    return count;
});

const GetPlaylistImageCountSchema = z.object({
    playlistId: z.string(),
});

export const getPlaylistImageCountFn = baseFunction
    .inputValidator((data: z.infer<typeof GetPlaylistImageCountSchema>) =>
        GetPlaylistImageCountSchema.parse(data)
    )
    .handler(async (ctx) => {
        const count = await getPlaylistImageCount(ctx.data.playlistId, requireOrganizationId(ctx));
        return count;
    });

