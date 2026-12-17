import { NextResponse } from "next/server";
import { eq, and, desc } from "drizzle-orm";
import { db } from "@/db";
import { labDrafts } from "@/db/schema";
import { currentUser } from "@/lib/server";

function cleanData(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const data = { ...(value as Record<string, unknown>) };
  // A draft is only ever a card design, so reject anything unexpectedly large.
  const json = JSON.stringify(data);
  if (json.length > 12000) return null;
  return json;
}
const cleanTitle = (v: unknown) => String(v || "Untitled idea").trim().slice(0, 60) || "Untitled idea";

export async function GET() {
  const u = await currentUser();
  if (!u) return NextResponse.json({ error: "Sign in first" }, { status: 401 });
  const drafts = await db.select().from(labDrafts).where(eq(labDrafts.userId, u.id)).orderBy(desc(labDrafts.updatedAt));
  return NextResponse.json({ drafts });
}

export async function POST(req: Request) {
  const u = await currentUser();
  if (!u) return NextResponse.json({ error: "Sign in first" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const data = cleanData(b.data);
  if (!data) return NextResponse.json({ error: "That design couldn't be saved as a draft." }, { status: 400 });
  const existing = await db.select({ id: labDrafts.id }).from(labDrafts).where(eq(labDrafts.userId, u.id));
  if (existing.length >= 40) return NextResponse.json({ error: "Your draft shelf is full! Delete an old idea first." }, { status: 400 });
  const [draft] = await db.insert(labDrafts).values({ userId: u.id, title: cleanTitle(b.title), data }).returning();
  return NextResponse.json({ draft });
}

export async function PATCH(req: Request) {
  const u = await currentUser();
  if (!u) return NextResponse.json({ error: "Sign in first" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const patch: Record<string, unknown> = { updatedAt: new Date() };
  if (b.title !== undefined) patch.title = cleanTitle(b.title);
  if (b.data !== undefined) {
    const data = cleanData(b.data);
    if (!data) return NextResponse.json({ error: "That design couldn't be saved as a draft." }, { status: 400 });
    patch.data = data;
  }
  const [draft] = await db.update(labDrafts).set(patch)
    .where(and(eq(labDrafts.id, Number(b.id)), eq(labDrafts.userId, u.id))).returning();
  if (!draft) return NextResponse.json({ error: "Draft not found" }, { status: 404 });
  return NextResponse.json({ draft });
}

export async function DELETE(req: Request) {
  const u = await currentUser();
  if (!u) return NextResponse.json({ error: "Sign in first" }, { status: 401 });
  await db.delete(labDrafts).where(and(eq(labDrafts.id, Number(new URL(req.url).searchParams.get("id"))), eq(labDrafts.userId, u.id)));
  return NextResponse.json({ ok: true });
}
