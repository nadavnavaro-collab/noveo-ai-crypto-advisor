import DashboardClient from "./dashboard-client";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb } from "../db";
import { preferences } from "../db/schema";
import { isNoveoAdmin } from "./admin-auth";
import { requireNoveoUser } from "./supabase-auth";

export const dynamic = "force-dynamic";

export default async function Home() {
  const user = await requireNoveoUser("/");
  const rows = await getDb().select().from(preferences).where(eq(preferences.userId, user.id)).limit(1);
  if (!rows[0]) redirect("/onboarding");
  return <DashboardClient user={user} isAdmin={isNoveoAdmin(user)} initialPreferences={rows[0]} />;
}
