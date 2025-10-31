import { getDb } from "@/database/setup";
import { images } from "@/drizzle/infoscreen-schema";
import type { InsertImage } from "@/drizzle/infoscreen-schema";
import { desc, eq } from "drizzle-orm";

export async function createImage(data: Omit<InsertImage, "id" | "createdAt" | "updatedAt"> & { id?: string }) {
    const db = getDb();
    const id = data.id ?? `img_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    await db.insert(images).values({
        id,
        ...data,
    } as any);
    return { id };
}

export async function listImagesByOrganization(organizationId: string) {
    const db = getDb();
    return db.select().from(images).where(eq(images.organizationId, organizationId)).orderBy(desc(images.createdAt)).all();
}


