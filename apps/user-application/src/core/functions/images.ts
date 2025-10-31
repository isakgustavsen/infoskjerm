import { createServerFn } from "@tanstack/react-start";
import { protectedFunctionMiddleware } from "@/core/middleware/auth";
import { z } from "zod";
import { createImage, listImagesByOrganization } from "@repo/data-ops/queries/images";
// Cloudflare Workers env
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { env } from "cloudflare:workers";

const baseFunction = createServerFn().middleware([
    protectedFunctionMiddleware,
]);

function requireEnv(name: string): string {
    const val = (env as any)?.[name] as string | undefined;
    if (!val) throw new Error(`Missing env ${name}`);
    return val;
}

// ===== Direct Upload URL =====
export const getDirectUploadUrlFn = baseFunction.handler(async (ctx) => {
    const accountId = requireEnv("CLOUDFLARE_ACCOUNT_ID");
    const token = requireEnv("CLOUDFLARE_IMAGES_TOKEN");

    const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/images/v2/direct_upload`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    if (!res.ok) {
        const text = await res.text();
        throw new Error(`Failed to get direct upload URL: ${text}`);
    }
    const data = await res.json() as any;
    const uploadURL = data?.result?.uploadURL as string | undefined;
    const cfImageId = data?.result?.id as string | undefined;
    if (!uploadURL || !cfImageId) throw new Error("Invalid direct upload response");
    return { uploadURL, cfImageId };
});

// ===== Finalize Image =====
const FinalizeSchema = z.object({
    cfImageId: z.string().min(1),
    name: z.string().min(1),
    expiresAt: z.date().optional(),
});

export const finalizeImageFn = baseFunction
    .inputValidator((data: z.infer<typeof FinalizeSchema>) => FinalizeSchema.parse(data))
    .handler(async (ctx) => {
        const accountId = requireEnv("CLOUDFLARE_ACCOUNT_ID");
        const token = requireEnv("CLOUDFLARE_IMAGES_TOKEN");

        // Fetch image details to derive orientation
        const detailsRes = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/images/v1/${ctx.data.cfImageId}`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        if (!detailsRes.ok) {
            const text = await detailsRes.text();
            throw new Error(`Failed to get image details: ${text}`);
        }
        const details = await detailsRes.json() as any;
        // Try to read dimensions from response; fallback portrait
        const width = details?.result?.variants?.[0]?.width ?? details?.result?.width;
        const height = details?.result?.variants?.[0]?.height ?? details?.result?.height;
        const orientation: "portrait" | "landscape" = width && height ? (width >= height ? "landscape" : "portrait") : "portrait";

        const { id } = await createImage({
            cfImageId: ctx.data.cfImageId,
            name: ctx.data.name,
            orientation,
            organizationId: ctx.context.organizationId!,
            uploadedBy: ctx.context.userId,
            expiresAt: ctx.data.expiresAt ?? null,
        } as any);
        return { id, cfImageId: ctx.data.cfImageId, orientation };
    });

// ===== List Images (org-scoped) =====
export const listImagesFn = baseFunction.handler(async (ctx) => {
    return listImagesByOrganization(ctx.context.organizationId!);
});


