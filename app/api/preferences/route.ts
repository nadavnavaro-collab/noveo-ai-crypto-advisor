import { eq } from "drizzle-orm";
import { getDb } from "../../../db";
import { preferences, profiles } from "../../../db/schema";
import { getNoveoUser } from "../../supabase-auth";

export async function POST(request: Request) {
  try {
    const user = await getNoveoUser();
    if (!user) return Response.json({ error: "Authentication required" }, { status: 401 });
    const payload = await request.json() as { assets?: string[]; investorType?: string; contentTypes?: string[] };
    if (!payload.assets?.length || !payload.investorType || !payload.contentTypes?.length) return Response.json({ error: "Complete every onboarding step" }, { status: 400 });
    const db = getDb();
    await db.insert(profiles).values({ id: user.id, email: user.email, name: user.name, investorType: payload.investorType, onboardingComplete: true }).onConflictDoUpdate({ target: profiles.id, set: { name: user.name, investorType: payload.investorType, onboardingComplete: true } });
    await db.insert(preferences).values({ userId: user.id, assets: payload.assets, contentTypes: payload.contentTypes, riskLevel: payload.investorType }).onConflictDoUpdate({ target: preferences.userId, set: { assets: payload.assets, contentTypes: payload.contentTypes, riskLevel: payload.investorType, updatedAt: new Date().toISOString() } });
    return Response.json({ saved: true });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unable to save preferences" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const user = await getNoveoUser();
    if (!user) return Response.json({ error: "Authentication required" }, { status: 401 });
    const db = getDb();
    const result = await db.select().from(preferences).where(eq(preferences.userId, user.id)).limit(1);
    return Response.json({ preferences: result[0] ?? null });
  } catch {
    return Response.json({ preferences: null });
  }
}
