import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { syncStudentProfile } from "@/lib/profile";
import { getDb } from "@/lib/db";
import { SignOutButton } from "@/components/sign-out-button";

export const dynamic = "force-dynamic";

type EnrollmentRow = {
  enrollment_id: string;
  title: string;
  slug: string;
  status: string;
  total_lessons: number;
  completed_lessons: number;
};

export default async function StudentPage() {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) redirect("/auth/sign-in");
  const profileId = await syncStudentProfile({ id: user.id, email: user.email, name: user.name });
  const sql = getDb();
  const enrollments = await sql`
    SELECT e.id AS enrollment_id, c.title, c.slug, e.status,
           COUNT(l.id)::int AS total_lessons,
           COUNT(lp.lesson_id) FILTER (WHERE lp.completed)::int AS completed_lessons
    FROM enrollments e
    JOIN courses c ON c.id = e.course_id
    LEFT JOIN course_modules m ON m.course_id = c.id
    LEFT JOIN lessons l ON l.module_id = m.id AND l.is_published = TRUE
    LEFT JOIN lesson_progress lp ON lp.enrollment_id = e.id AND lp.lesson_id = l.id
    WHERE e.student_id = ${profileId}
    GROUP BY e.id, c.title, c.slug, e.status
    ORDER BY e.enrolled_at DESC
  ` as unknown as EnrollmentRow[];

  return <main className="subpage">
    <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></Link><div className="header-actions"><Link className="nav-cta" href="/courses">Catalogue ↗</Link><SignOutButton /></div></header>
    <section className="subpage-content">
      <div className="eyebrow">ESPACE APPRENANT</div>
      <h1>Bienvenue, <em>{user.name || "apprenant"}.</em></h1>
      <p className="sublead">Retrouvez vos formations et suivez votre progression pédagogique.</p>
      <div className="dashboard-grid">
        <article><span>FORMATIONS</span><strong>{enrollments.length}</strong><p>Formations auxquelles vous êtes inscrit.</p></article>
        <article><span>LEÇONS TERMINÉES</span><strong>{enrollments.reduce((sum, item) => sum + item.completed_lessons, 0)}</strong><p>Leçons validées dans vos parcours.</p></article>
        <article><span>CERTIFICATS</span><strong>—</strong><p>Les certificats vérifiables seront affichés ici.</p></article>
      </div>
      <div className="admin-course-list"><div className="eyebrow">MES FORMATIONS</div><h2>Mon apprentissage</h2>
        {enrollments.length ? enrollments.map(item => {
          const percent = item.total_lessons ? Math.round((item.completed_lessons / item.total_lessons) * 100) : 0;
          return <article key={item.enrollment_id}><div><strong>{item.title}</strong><small>{item.completed_lessons}/{item.total_lessons} leçons · {percent}%</small></div><Link className="small-action" href={`/courses/${item.slug}`}>Continuer</Link></article>;
        }) : <div className="empty-state"><h2>Vous n’êtes inscrit à aucune formation.</h2><p>Parcourez le catalogue et choisissez votre premier parcours d’apprentissage.</p><Link className="primary-btn" href="/courses">Explorer le catalogue <span>→</span></Link></div>}
      </div>
      <div className="notice">Connecté avec {user.email}. Les fonctions de validation des leçons et les certificats seront ajoutés dans les prochaines étapes.</div>
    </section>
  </main>;
}
