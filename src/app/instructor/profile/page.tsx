import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { ProfileForm } from "@/components/profile-form";

export const dynamic = "force-dynamic";

export default async function InstructorProfilePage() {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) redirect("/auth/sign-in");
  const sql = getDb();
  const rows = await sql`
    SELECT p.email, p.full_name, p.preferred_language,
           p.professional_title, p.bio, p.expertise, p.qualifications
    FROM profiles p
    JOIN profile_roles pr ON pr.profile_id = p.id
    JOIN roles r ON r.id = pr.role_id
    WHERE p.auth_user_id = ${user.id} AND p.status = 'active'
      AND r.code = 'instructor'
    LIMIT 1
  `;
  if (!rows.length) redirect("/student");
  const profile = rows[0] as {
    email: string; full_name: string; preferred_language: string;
    professional_title: string | null; bio: string | null;
    expertise: string | null; qualifications: string | null;
  };

  return <main className="subpage">
    <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></Link><Link className="nav-cta" href="/instructor">Retour à l’espace formateur ↗</Link></header>
    <section className="subpage-content auth-wrap">
      <div className="eyebrow">ESPACE FORMATEUR</div>
      <h1>Mon profil <em>professionnel.</em></h1>
      <p className="sublead">Présentez votre parcours, vos qualifications et vos domaines d’expertise aux apprenants.</p>
      <ProfileForm
        instructor
        initialName={profile.full_name}
        initialLanguage={profile.preferred_language}
        email={profile.email}
        initialProfessionalTitle={profile.professional_title}
        initialBio={profile.bio}
        initialExpertise={profile.expertise}
        initialQualifications={profile.qualifications}
      />
    </section>
  </main>;
}
