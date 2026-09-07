import type { NoveoUser } from "./supabase-auth";

export function isNoveoAdmin(user: NoveoUser): boolean {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(adminEmail && user.email.trim().toLowerCase() === adminEmail);
}
