import { ACCESS_COOKIE, REFRESH_COOKIE } from "../../../supabase-auth";

export async function POST() {
  const response = Response.json({ authenticated: false });
  response.headers.append("Set-Cookie", `${ACCESS_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
  response.headers.append("Set-Cookie", `${REFRESH_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
  return response;
}
