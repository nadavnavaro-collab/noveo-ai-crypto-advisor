import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export type NoveoUser = { id: string; email: string; name: string };

const SUPABASE_URL = process.env.SUPABASE_URL ?? "";
const SUPABASE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY ?? "";
export const ACCESS_COOKIE = "noveo_access_token";
export const REFRESH_COOKIE = "noveo_refresh_token";

export function supabaseConfig() {
  if (!SUPABASE_URL || !SUPABASE_KEY) throw new Error("Supabase authentication is not configured");
  return { url: SUPABASE_URL.replace(/\/$/, ""), key: SUPABASE_KEY };
}

export async function getNoveoUser(): Promise<NoveoUser | null> {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!token) return null;
  try {
    const { url, key } = supabaseConfig();
    const response = await fetch(`${url}/auth/v1/user`, { headers: { apikey: key, authorization: `Bearer ${token}` }, cache: "no-store" });
    if (!response.ok) return null;
    const user = await response.json() as { id: string; email?: string; user_metadata?: { full_name?: string; name?: string } };
    return { id: user.id, email: user.email ?? "", name: user.user_metadata?.full_name ?? user.user_metadata?.name ?? user.email?.split("@")[0] ?? "Investor" };
  } catch { return null; }
}

export async function requireNoveoUser(returnTo = "/"): Promise<NoveoUser> {
  const user = await getNoveoUser();
  if (user) return user;
  redirect(`/login?returnTo=${encodeURIComponent(returnTo)}`);
}
