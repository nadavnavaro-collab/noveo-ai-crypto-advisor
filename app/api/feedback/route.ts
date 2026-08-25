import { eq, and } from "drizzle-orm";
import { getDb } from "../../../db";
import { feedback } from "../../../db/schema";

export async function POST(request: Request) {
  try {
    const payload = await request.json() as { userId?: string; contentId?: string; contentType?: string; vote?: "up" | "down" };
    if (!payload.userId || !payload.contentId || !payload.contentType || !["up", "down"].includes(payload.vote ?? "")) {
      return Response.json({ error: "Invalid feedback" }, { status: 400 });
    }
    const db = getDb();
    const existing = await db.select().from(feedback).where(and(eq(feedback.userId, payload.userId), eq(feedback.contentId, payload.contentId))).limit(1);
    if (existing[0]) {
      await db.update(feedback).set({ vote: payload.vote! }).where(eq(feedback.id, existing[0].id));
    } else {
      await db.insert(feedback).values({ userId: payload.userId, contentId: payload.contentId, contentType: payload.contentType, vote: payload.vote! });
    }
    return Response.json({ saved: true });
  } catch {
    return Response.json({ saved: false, fallback: true });
  }
}
