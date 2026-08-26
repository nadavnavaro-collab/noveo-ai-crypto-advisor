import { eq, and } from "drizzle-orm";
import { getDb } from "../../../db";
import { feedback } from "../../../db/schema";
import { getNoveoUser } from "../../supabase-auth";

export async function POST(request: Request) {
  try {
    const user = await getNoveoUser();
    if (!user) return Response.json({ error: "Authentication required" }, { status: 401 });
    const payload = await request.json() as { contentId?: string; contentType?: string; vote?: "up" | "down" };
    if (!payload.contentId || !payload.contentType || !["up", "down"].includes(payload.vote ?? "")) {
      return Response.json({ error: "Invalid feedback" }, { status: 400 });
    }
    const db = getDb();
    const existing = await db.select().from(feedback).where(and(eq(feedback.userId, user.id), eq(feedback.contentId, payload.contentId))).limit(1);
    if (existing[0]) {
      await db.update(feedback).set({ vote: payload.vote! }).where(eq(feedback.id, existing[0].id));
    } else {
      await db.insert(feedback).values({ userId: user.id, contentId: payload.contentId, contentType: payload.contentType, vote: payload.vote! });
    }
    return Response.json({ saved: true });
  } catch {
    return Response.json({ saved: false, error: "Unable to save feedback" }, { status: 500 });
  }
}
