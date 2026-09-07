import { desc } from "drizzle-orm";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getDb } from "../../db";
import { feedback, preferences, profiles } from "../../db/schema";
import { isNoveoAdmin } from "../admin-auth";
import { requireNoveoUser } from "../supabase-auth";

export const dynamic = "force-dynamic";

function Cell({ value }: { value: unknown }) {
  const text = Array.isArray(value) ? value.join(", ") : String(value ?? "—");
  return <td title={text}>{text}</td>;
}

export default async function AdminPage() {
  const user = await requireNoveoUser("/admin");
  if (!isNoveoAdmin(user)) redirect("/");

  const db = getDb();
  const [profileRows, preferenceRows, feedbackRows] = await Promise.all([
    db.select().from(profiles).orderBy(desc(profiles.createdAt)).limit(50),
    db.select().from(preferences).orderBy(desc(preferences.updatedAt)).limit(50),
    db.select().from(feedback).orderBy(desc(feedback.createdAt)).limit(50),
  ]);

  return <main className="admin-page">
    <header className="admin-header">
      <Link className="brand brand-lockup" href="/"><span className="brand-mark">N</span><span className="brand-copy"><span className="brand-word"><b>N</b>OVEO <em>AI</em></span><small>ADMIN CONSOLE</small></span></Link>
      <div><p className="eyebrow">SECURE DATABASE VIEW</p><h1>Application data</h1><p>Read-only view · signed in as {user.email}</p></div>
      <Link className="ghost-button admin-back" href="/">← Dashboard</Link>
    </header>

    <section className="admin-stats" aria-label="Database summary">
      <article><span>Profiles</span><strong>{profileRows.length}</strong></article>
      <article><span>Preferences</span><strong>{preferenceRows.length}</strong></article>
      <article><span>Feedback</span><strong>{feedbackRows.length}</strong></article>
    </section>

    <DataSection title="Profiles" description="Application profiles linked to Supabase user IDs" empty="No profiles yet.">
      {profileRows.length > 0 && <table><thead><tr><th>Name</th><th>Email</th><th>Investor type</th><th>Onboarding</th><th>Created</th></tr></thead><tbody>{profileRows.map(row=><tr key={row.id}><Cell value={row.name}/><Cell value={row.email}/><Cell value={row.investorType}/><Cell value={row.onboardingComplete ? "Complete" : "Pending"}/><Cell value={row.createdAt}/></tr>)}</tbody></table>}
    </DataSection>

    <DataSection title="Preferences" description="Assets and content selected during onboarding" empty="No preferences yet.">
      {preferenceRows.length > 0 && <table><thead><tr><th>User ID</th><th>Assets</th><th>Content types</th><th>Risk profile</th><th>Updated</th></tr></thead><tbody>{preferenceRows.map(row=><tr key={row.id}><Cell value={row.userId}/><Cell value={row.assets}/><Cell value={row.contentTypes}/><Cell value={row.riskLevel}/><Cell value={row.updatedAt}/></tr>)}</tbody></table>}
    </DataSection>

    <DataSection title="Feedback" description="Latest content votes, newest first" empty="No feedback yet.">
      {feedbackRows.length > 0 && <table><thead><tr><th>User ID</th><th>Content ID</th><th>Type</th><th>Vote</th><th>Created</th></tr></thead><tbody>{feedbackRows.map(row=><tr key={row.id}><Cell value={row.userId}/><Cell value={row.contentId}/><Cell value={row.contentType}/><Cell value={row.vote}/><Cell value={row.createdAt}/></tr>)}</tbody></table>}
    </DataSection>
  </main>;
}

function DataSection({ title, description, empty, children }: { title: string; description: string; empty: string; children: React.ReactNode }) {
  return <section className="admin-table-card"><div className="admin-table-head"><div><h2>{title}</h2><p>{description}</p></div><span>Up to 50 rows</span></div><div className="admin-table-scroll">{children || <p className="admin-empty">{empty}</p>}</div></section>;
}
