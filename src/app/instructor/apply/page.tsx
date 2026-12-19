import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { InstructorApplicationForm } from "@/components/instructor-application-form";

export const dynamic = "force-dynamic";

export default async function InstructorApplyPage() {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) redirect("/auth/sign-in");
  const sql = getDb();
  const rows = await sql`
    SELECT p.id, EXISTS (
      SELECT 1 FROM profile_roles pr JOIN roles r ON r.id = pr.role_id
      WHERE pr.profile_id = p.id AND r.code = 'instructor'
    ) AS is_instructor
    FROM profiles p
    WHERE p.auth_user_id = ${user.id} AND p.status = 'active'
    LIMIT 1
  `;
  if (!rows.length) redirect("/student");
  if (rows[0].is_instructor) redirect("/instructor");
  const applications = await sql`
    SELECT status, submitted_at, reviewed_at, review_note
    FROM instructor_applications
    WHERE profile_id = ${rows[0].id}
    ORDER BY submitted_at DESC LIMIT 1
  `;
  const application = applications[0];

  return <main className="subpage">
    <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></Link><Link className="nav-cta" href="/student">Espace apprenant ↗</Link></header>
    <section className="subpage-content auth-wrap">
      <div className="eyebrow">REJOINDRE L’ÉQUIPE PÉDAGOGIQUE</div>
      <h1>Devenir <em>formateur.</em></h1>
      <p className="sublead">Présentez votre parcours et vos compétences. L’accès formateur est accordé uniquement après examen et approbation par l’administration.</p>
      {application?.status === "pending" ? <div className="notice">Votre candidature est en cours d’examen depuis le {new Date(application.submitted_at).toLocaleDateString("fr-FR")}. Vous serez informé de la décision dans cet espace.</div> :
       application?.status === "approved" ? <div className="notice">Votre candidature a été approuvée. Accédez à votre espace formateur.</div> :
       <>{application?.status === "rejected" && <div className="notice"><strong>Décision : candidature non retenue.</strong>{application.reviewed_at && <p>Décision prise le {new Date(application.reviewed_at).toLocaleDateString("fr-FR")}.</p>}{application.review_note && <p>Retour de l’administration : {application.review_note}</p>}<p>Vous pouvez soumettre une nouvelle candidature après avoir pris connaissance de ce retour.</p></div>}<InstructorApplicationForm /></>}
    </section>
  </main>;
}
