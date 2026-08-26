import { eq } from "drizzle-orm";
import { getDb } from "../../../db";
import { preferences, profiles } from "../../../db/schema";

const DEMO_USER_ID = "reviewer-demo";

export async function POST(request: Request) {
  try {
    const payload = await request.json() as { assets?: string[]; investorType?: string; contentTypes?: string[] };
    if (!payload.assets?.length || !payload.investorType || !payload.contentTypes?.length) return Response.json({ error: "Complete every onboarding step" }, { status: 400 });
    const db = getDb();
    await db.insert(profiles).values({ id: DEMO_USER_ID, email: "reviewer@noveo-ai.demo", name: "Noveo Reviewer", investorType: payload.investorType, onboardingComplete: true }).onConflictDoUpdate({ target: profiles.id, set: { investorType: payload.investorType, onboardingComplete: true } });
    await db.insert(preferences).values({ userId: DEMO_USER_ID, assets: payload.assets, contentTypes: payload.contentTypes, riskLevel: payload.investorType }).onConflictDoUpdate({ target: preferences.userId, set: { assets: payload.assets, contentTypes: payload.contentTypes, riskLevel: payload.investorType } });
    return Response.json({ saved: true });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unable to save preferences" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const db = getDb();
    const result = await db.select().from(preferences).where(eq(preferences.userId, DEMO_USER_ID)).limit(1);
    return Response.json({ preferences: result[0] ?? null });
  } catch {
    return Response.json({ preferences: null });
  }
}
