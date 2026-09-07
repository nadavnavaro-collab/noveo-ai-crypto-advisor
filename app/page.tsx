import DashboardClient from "./dashboard-client";
import { isNoveoAdmin } from "./admin-auth";
import { requireNoveoUser } from "./supabase-auth";

export const dynamic = "force-dynamic";

export default async function Home() {
  const user = await requireNoveoUser("/");
  return <DashboardClient user={user} isAdmin={isNoveoAdmin(user)} />;
}
