import Link from "next/link";
import { getDb } from "@/lib/db";
import { auth } from "@/lib/auth/server";
import { syncStudentProfile } from "@/lib/profile";

export const dynamic = "force-dynamic";

export default async function CoursesPage() {
  let categories: {id:string;name:string;slug:string}[] = [];
  let courses: {id:string;title:string;summary:string|null;slug:string;language:string;level:string;category_name:string|null;estimated_hours:number|null}[] = [];
  try {
    const sql = getDb();
    const { data } = await auth.getSession();
    const user = data?.user;
    const profileId = user ? await syncStudentProfile({ id: user.id, email: user.email, name: user.name }) : null;
    const results = await Promise.all([
      sql`SELECT id, name, slug FROM categories WHERE is_active = TRUE ORDER BY sort_order, name`,
      sql`SELECT c.id,c.title,c.summary,c.slug,c.language,c.level,c.estimated_hours,cat.name AS category_name
          FROM courses c LEFT JOIN categories cat ON cat.id=c.category_id
          WHERE c.publication_status='published'
          ORDER BY c.published_at DESC NULLS LAST,c.created_at DESC`,
    ]);
    categories = results[0] as unknown as typeof categories;
    courses = results[1] as unknown as typeof courses;
    if (profileId) {
      const activeCourse = await sql`
        SELECT e.course_id
        FROM enrollments e
        JOIN courses c ON c.id = e.course_id
        WHERE e.student_id = ${profileId} AND e.status = 'active'
          AND (
            EXISTS (
              SELECT 1 FROM lessons required_lesson
              JOIN course_modules required_module ON required_module.id = required_lesson.module_id
              LEFT JOIN lesson_progress progress ON progress.lesson_id = required_lesson.id
                AND progress.enrollment_id = e.id AND progress.completed = TRUE
              WHERE required_module.course_id = e.course_id
                AND required_lesson.is_published = TRUE AND required_lesson.is_required = TRUE
                AND progress.lesson_id IS NULL
            )
            OR EXISTS (
              SELECT 1 FROM assessments required_assessment
              WHERE required_assessment.course_id = e.course_id
                AND required_assessment.is_published = TRUE AND required_assessment.is_required = TRUE
                AND NOT EXISTS (
                  SELECT 1 FROM assessment_attempts attempt
                  WHERE attempt.assessment_id = required_assessment.id
                    AND attempt.student_id = e.student_id AND attempt.passed = TRUE
                    AND attempt.score >= GREATEST(80, COALESCE(required_assessment.passing_score, c.passing_score, 80))
                )
            )
          )
        ORDER BY e.enrolled_at ASC
        LIMIT 1
      `;
      if (activeCourse.length) courses = courses.filter(course => course.id === activeCourse[0].course_id);
    }
  } catch {
    // The public catalogue remains available while deployment environment variables are being configured.
  }

  return <main className="subpage">
    <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></Link><Link className="nav-cta" href="/auth/sign-in">Connexion ↗</Link></header>
    <section className="subpage-content">
      <div className="eyebrow">CATALOGUE ACADÉMIQUE</div>
      <h1>Explorez nos <em>formations.</em></h1>
      <p className="sublead">Découvrez nos parcours de formation. Les cours partenaires sont publiés uniquement lorsque les droits de diffusion sont confirmés.</p>
      <div className="filter-row">{categories.map(category=><span className="filter-chip" key={category.id}>{category.name}</span>)}</div>
      {courses.length ? <div className="public-course-grid">{courses.map(course=><Link className="public-course-card" href={`/courses/${course.slug}`} key={course.id}><span>{course.category_name || "Formation SYNORA"}</span><h2>{course.title}</h2><p>{course.summary || "Description détaillée à venir."}</p><div className="course-meta"><span>{course.level === "beginner" ? "Débutant" : course.level === "intermediate" ? "Intermédiaire" : course.level === "advanced" ? "Avancé" : "Tous niveaux"}</span><span>{course.language.toUpperCase()}</span>{course.estimated_hours ? <span>{course.estimated_hours} h</span> : null}</div><strong>Voir la formation →</strong></Link>)}</div> : <div className="empty-state"><div className="empty-icon">✳</div><h2>Le catalogue se prépare.</h2><p>Les premières formations apparaîtront ici dès qu’elles auront été créées et publiées par l’équipe pédagogique.</p><Link className="primary-btn" href="/">Retour à l’accueil <span>→</span></Link></div>}
    </section>
  </main>;
}
