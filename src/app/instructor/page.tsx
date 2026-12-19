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
  const pdfLessons = await sql`
    SELECT l.id AS lesson_id, l.title AS lesson_title, c.slug AS course_slug, c.title AS course_title
    FROM lessons l
    JOIN course_modules m ON m.id=l.module_id
    JOIN courses c ON c.id=m.course_id
    WHERE c.instructor_id = ${access[0].id} AND l.content_type = 'document' AND l.is_published = TRUE
    ORDER BY c.title, m.sort_order, l.sort_order
  ` as unknown as {lesson_id:string;lesson_title:string;course_slug:string;course_title:string}[];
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
      <div className="admin-course-list"><div className="eyebrow">DOCUMENTS ET QUESTIONS</div><h2>Questions des apprenants sur vos PDF</h2>{pdfLessons.length ? pdfLessons.map(item => <article key={item.lesson_id}><div><strong>{item.lesson_title}</strong><small>{item.course_title}</small></div><Link className="small-action" href={`/learn/${item.course_slug}/${item.lesson_id}`}>Ouvrir le PDF et répondre ↗</Link></article>) : <p>Les PDF publiés de vos formations apparaîtront ici. Chaque document disposera de son propre espace de questions.</p>}</div>
      <AdminAssessmentManager
        courses={courses as {id:string;title:string}[]}
        initialAssessments={assessments as {id:string;course_id:string;title:string;assessment_type:string;passing_score:number|null;is_required:boolean;is_published:boolean}[]}
      />
      <div className="notice">Vous pouvez gérer uniquement les évaluations des formations dont vous êtes le formateur. Les réponses correctes restent utilisées uniquement pour la correction côté serveur.</div>
    </section>
  </main>;
}
