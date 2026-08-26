import OnboardingClient from "./onboarding-client";
import { requireNoveoUser } from "../supabase-auth";

export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  await requireNoveoUser("/onboarding");
  return <OnboardingClient />;
}
