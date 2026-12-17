import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { ProfileForm } from "@/components/profile-form";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) redirect("/auth/sign-in");
  const sql = getDb();
  const rows = await sql`
    SELECT email, full_name, preferred_language
    FROM profiles
    WHERE auth_user_id = ${user.id} AND status = 'active'
    LIMIT 1
  `;
  if (!rows.length) redirect("/student");
  const profile = rows[0] as { email: string; full_name: string; preferred_language: string };

  return <main className="subpage">
    <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></Link><Link className="nav-cta" href="/student">Retour à mon espace ↗</Link></header>
    <section className="subpage-content auth-wrap">
      <div className="eyebrow">MON COMPTE</div>
      <h1>Mon <em>profil.</em></h1>
      <p className="sublead">Consultez et mettez à jour les informations de votre compte SYNORA Academy.</p>
      <ProfileForm initialName={profile.full_name} initialLanguage={profile.preferred_language} email={profile.email} />
    </section>
  </main>;
}
