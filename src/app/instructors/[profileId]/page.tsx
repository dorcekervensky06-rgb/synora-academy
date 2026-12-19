import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

type Instructor = {
  id: string;
  full_name: string;
  professional_title: string | null;
  bio: string | null;
  expertise: string | null;
  qualifications: string | null;
};
type Course = {
  slug: string;
  title: string;
  summary: string | null;
  language: string;
  level: string;
  estimated_hours: number | null;
};

export default async function PublicInstructorPage({
  params,
}: {
  params: Promise<{ profileId: string }>;
}) {
  const { profileId } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(profileId)) notFound();

  const sql = getDb();
  const instructors = await sql`
    SELECT p.id, p.full_name, p.professional_title, p.bio, p.expertise, p.qualifications
    FROM profiles p
    JOIN profile_roles pr ON pr.profile_id = p.id
    JOIN roles r ON r.id = pr.role_id
    WHERE p.id = ${profileId} AND p.status = 'active' AND r.code = 'instructor'
    LIMIT 1
  ` as unknown as Instructor[];
  const instructor = instructors[0];
  if (!instructor) notFound();

  const courses = await sql`
    SELECT slug, title, summary, language, level, estimated_hours
    FROM courses
    WHERE instructor_id = ${instructor.id} AND publication_status = 'published'
    ORDER BY published_at DESC NULLS LAST, created_at DESC
  ` as unknown as Course[];

  return (
    <main className="subpage">
      <header className="topbar">
        <Link className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></Link>
        <Link className="nav-cta" href="/courses">Catalogue ↗</Link>
      </header>
      <section className="subpage-content">
        <div className="eyebrow">ÉQUIPE PÉDAGOGIQUE · SYNORA ACADEMY</div>
        <h1>{instructor.full_name}</h1>
        {instructor.professional_title ? <p className="sublead">{instructor.professional_title}</p> : null}
        {instructor.bio ? <section className="admin-course-list"><h2>Présentation</h2><p>{instructor.bio}</p></section> : null}
        {instructor.expertise ? <section className="admin-course-list"><h2>Domaines d’expertise</h2><p>{instructor.expertise}</p></section> : null}
        {instructor.qualifications ? <section className="admin-course-list"><h2>Diplômes et qualifications</h2><p>{instructor.qualifications}</p></section> : null}
        <section className="admin-course-list">
          <div className="eyebrow">PARCOURS PÉDAGOGIQUE</div>
          <h2>Formations publiées</h2>
          {courses.length ? <div className="public-course-grid">
            {courses.map(course => <Link className="public-course-card" href={`/courses/${course.slug}`} key={course.slug}>
              <span>Formation SYNORA</span>
              <h2>{course.title}</h2>
              <p>{course.summary || "Découvrez le programme de cette formation."}</p>
              <div className="course-meta">
                <span>{course.language.toUpperCase()}</span>
                <span>{course.level === "beginner" ? "Débutant" : course.level === "intermediate" ? "Intermédiaire" : course.level === "advanced" ? "Avancé" : "Tous niveaux"}</span>
                {course.estimated_hours ? <span>{course.estimated_hours} h</span> : null}
              </div>
              <strong>Voir la formation →</strong>
            </Link>)}
          </div> : <p>Ce formateur n’a pas encore de formation publiée.</p>}
          <p><Link className="small-action" href="/courses">Explorer toutes les formations →</Link></p>
        </section>
      </section>
    </main>
  );
}
