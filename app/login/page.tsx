"use client";

import { FormEvent, useState } from "react";

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError(""); setBusy(true);
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "");
    if (!email.includes("@")) { setError("Enter a valid email address."); setBusy(false); return; }
    window.setTimeout(() => { window.location.href = mode === "signup" ? "/onboarding" : "/"; }, 700);
  };
  return <main className="auth-page">
    <section className="auth-visual"><a className="brand auth-brand brand-lockup" href="/"><span className="brand-mark">N</span><span className="brand-copy"><span className="brand-word"><b>N</b>OVEO <em>AI</em></span><small>BY NADAV NAVARO</small></span></a><div className="auth-copy"><span className="ai-badge">✦ INTELLIGENCE, PERSONALIZED</span><h1>Invest with context.<br/><em>Not noise.</em></h1><p>Your market, your strategy, one clear daily signal.</p></div><div className="auth-orbit"><div className="orbit-ring one"/><div className="orbit-ring two"/><div className="orbit-core">N</div><span className="orbit-dot a"/><span className="orbit-dot b"/></div><small>AI-powered insights · Live market data · Built for clarity</small></section>
    <section className="auth-form-wrap"><div className="auth-form-card"><div className="mobile-brand brand-lockup"><span className="brand-mark">N</span><span className="brand-copy"><span className="brand-word"><b>N</b>OVEO <em>AI</em></span><small>BY NADAV NAVARO</small></span></div><p className="eyebrow">WELCOME TO NOVEO AI</p><h2>{mode === "login" ? "Good to see you again." : "Start investing with clarity."}</h2><p className="form-intro">{mode === "login" ? "Sign in to open your personalized market briefing." : "Create your free profile in less than a minute."}</p><form onSubmit={submit}>{mode === "signup" && <label>Full name<input name="name" placeholder="Your name" autoComplete="name" required /></label>}<label>Email address<input name="email" type="email" placeholder="you@example.com" autoComplete="email" required /></label><label><span>Password <button type="button" className="forgot">Forgot password?</button></span><input name="password" type="password" placeholder="At least 8 characters" minLength={8} autoComplete={mode === "login" ? "current-password" : "new-password"} required /></label>{error && <div className="form-error">{error}</div>}<button className="auth-submit" disabled={busy}>{busy ? "Opening Noveo AI…" : mode === "login" ? "Sign in →" : "Create account →"}</button></form><div className="auth-switch">{mode === "login" ? "New to Noveo AI?" : "Already have an account?"}<button onClick={()=>setMode(mode === "login" ? "signup" : "login")}>{mode === "login" ? "Create an account" : "Sign in"}</button></div><div className="demo-note"><span>✦</span><div><strong>Reviewer shortcut</strong><p>Use any valid email and an 8-character password to explore the demo.</p></div></div></div></section>
  </main>;
}
