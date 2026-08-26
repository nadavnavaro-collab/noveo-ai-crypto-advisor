import { ACCESS_COOKIE, REFRESH_COOKIE, supabaseConfig } from "../../../supabase-auth";

export async function POST(request: Request) {
  try {
    const { name, email, password } = await request.json() as { name?: string; email?: string; password?: string };
    if (!name || !email || !password || password.length < 8) return Response.json({ error: "Enter a name, valid email and password of at least 8 characters." }, { status: 400 });
    const { url, key } = supabaseConfig();
    const auth = await fetch(`${url}/auth/v1/signup`, { method: "POST", headers: { apikey: key, "content-type": "application/json" }, body: JSON.stringify({ email, password, data: { full_name: name } }) });
    const data = await auth.json() as { access_token?: string; refresh_token?: string; expires_in?: number; msg?: string; error_description?: string };
    if (!auth.ok) return Response.json({ error: data.msg ?? data.error_description ?? "Unable to create account." }, { status: 400 });
    if (!data.access_token || !data.refresh_token) return Response.json({ confirmationRequired: true, message: "Check your email to confirm your account, then sign in." });
    const response = Response.json({ authenticated: true });
    response.headers.append("Set-Cookie", `${ACCESS_COOKIE}=${data.access_token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${data.expires_in ?? 3600}`);
    response.headers.append("Set-Cookie", `${REFRESH_COOKIE}=${data.refresh_token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000`);
    return response;
  } catch { return Response.json({ error: "Unable to create account right now." }, { status: 500 }); }
}
