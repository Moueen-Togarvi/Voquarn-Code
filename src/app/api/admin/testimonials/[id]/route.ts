import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { db } from "@/db";
import { testimonials } from "@/db/schema";
import { auth, isAdminSession } from "@/lib/auth";
import { TESTIMONIALS_CACHE_TAG } from "@/lib/data";
import { eq } from "drizzle-orm";
import { AdminValidationError, parsePositiveId, parseTestimonial } from "@/lib/admin-validation";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!isAdminSession(session)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id: rawId } = await params;
  try {
    const id = parsePositiveId(rawId);
    const body = await req.json();
    const [updated] = await db.update(testimonials).set(parseTestimonial(body)).where(eq(testimonials.id, id)).returning();
    if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
    revalidateTag(TESTIMONIALS_CACHE_TAG, { expire: 0 });
    revalidatePath("/", "layout");
    return NextResponse.json(updated);
  } catch (error) {
    if (error instanceof AdminValidationError) return NextResponse.json({ error: error.message }, { status: 400 });
    console.error("PUT /api/admin/testimonials/[id] error:", error);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!isAdminSession(session)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id: rawId } = await params;
  try {
    const id = parsePositiveId(rawId);
    const [deleted] = await db.delete(testimonials).where(eq(testimonials.id, id)).returning();
    if (!deleted) return NextResponse.json({ error: "Not found" }, { status: 404 });
    revalidateTag(TESTIMONIALS_CACHE_TAG, { expire: 0 });
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof AdminValidationError) return NextResponse.json({ error: error.message }, { status: 400 });
    console.error("DELETE /api/admin/testimonials/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
