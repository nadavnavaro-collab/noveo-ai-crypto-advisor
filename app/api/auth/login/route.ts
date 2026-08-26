import { ACCESS_COOKIE, REFRESH_COOKIE, supabaseConfig } from "../../../supabase-auth";

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json() as { email?: string; password?: string };
    if (!email || !password) return Response.json({ error: "Email and password are required." }, { status: 400 });
    const { url, key } = supabaseConfig();
    const auth = await fetch(`${url}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: key, "content-type": "application/json" }, body: JSON.stringify({ email, password }) });
    if (!auth.ok) return Response.json({ error: "Invalid email or password." }, { status: 401 });
    const session = await auth.json() as { access_token: string; refresh_token: string; expires_in?: number };
    const response = Response.json({ authenticated: true });
    response.headers.append("Set-Cookie", `${ACCESS_COOKIE}=${session.access_token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${session.expires_in ?? 3600}`);
    response.headers.append("Set-Cookie", `${REFRESH_COOKIE}=${session.refresh_token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000`);
    return response;
  } catch { return Response.json({ error: "Unable to sign in right now." }, { status: 500 }); }
}
