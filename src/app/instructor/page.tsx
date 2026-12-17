import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { AdminAssessmentManager } from "@/components/admin-assessment-manager";

export const dynamic = "force-dynamic";

export default async function InstructorPage() {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) redirect("/auth/sign-in");
  const sql = getDb();
  const access = await sql`
    SELECT p.id, p.email
    FROM profiles p
    JOIN profile_roles pr ON pr.profile_id = p.id
    JOIN roles r ON r.id = pr.role_id
    WHERE p.auth_user_id = ${user.id} AND p.status = 'active' AND r.code = 'instructor'
    LIMIT 1
  `;
  if (!access.length) redirect("/student");

  const courses = await sql`
    SELECT id, title FROM courses
    WHERE instructor_id = ${access[0].id}
    ORDER BY title
  `;
  const assessments = await sql`
    SELECT a.id, a.course_id, a.title, a.assessment_type, a.passing_score, a.is_required, a.is_published
    FROM assessments a
    JOIN courses c ON c.id = a.course_id
    WHERE c.instructor_id = ${access[0].id}
    ORDER BY a.title
  `;

  return <main className="subpage">
    <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></Link><div className="header-actions"><Link className="nav-cta" href="/instructor/profile">Mon profil formateur ↗</Link><Link className="nav-cta" href="/student">Espace apprenant</Link></div></header>
    <section className="subpage-content">
      <div className="eyebrow">ESPACE FORMATEUR</div>
      <h1>Gérer vos <em>évaluations.</em></h1>
      <p className="sublead">Connecté en tant que {String(access[0].email)}. Créez les examens et quiz des formations qui vous sont attribuées, rédigez les questions et choisissez le moment de publication.</p>
      <AdminAssessmentManager
        courses={courses as {id:string;title:string}[]}
        initialAssessments={assessments as {id:string;course_id:string;title:string;assessment_type:string;passing_score:number|null;is_required:boolean;is_published:boolean}[]}
      />
      <div className="notice">Vous pouvez gérer uniquement les évaluations des formations dont vous êtes le formateur. Les réponses correctes restent utilisées uniquement pour la correction côté serveur.</div>
    </section>
  </main>;
}
