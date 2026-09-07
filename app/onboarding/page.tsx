import OnboardingClient from "./onboarding-client";
import { eq } from "drizzle-orm";
import { getDb } from "../../db";
import { preferences } from "../../db/schema";
import { requireNoveoUser } from "../supabase-auth";

export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const user = await requireNoveoUser("/onboarding");
  const rows = await getDb().select().from(preferences).where(eq(preferences.userId, user.id)).limit(1);
  return <OnboardingClient initialPreferences={rows[0] ?? null} />;
}
