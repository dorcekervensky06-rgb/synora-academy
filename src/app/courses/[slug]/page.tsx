import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { EnrollButton } from "@/components/enroll-button";
import { syncStudentProfile } from "@/lib/profile";

export const dynamic = "force-dynamic";

type Course = { id:string; instructor_id:string|null; slug:string; title:string; summary:string|null; description:string|null; language:string; level:string; estimated_hours:number|null; passing_score:number; certificate_fee_gds:number; instructor_name:string|null; instructor_title:string|null; instructor_bio:string|null; instructor_expertise:string|null; instructor_qualifications:string|null };
type Module = { id:string; title:string; description:string|null; lessons:{id:string;title:string;content_type:string;duration_minutes:number|null}[] };

export default async function CourseDetailPage({ params }: { params: Promise<{slug:string}> }) {
  const { slug } = await params;
  const sql = getDb();
  const rows = await sql`
    SELECT c.id,c.instructor_id,c.slug,c.title,c.summary,c.description,c.language,c.level,c.estimated_hours,c.passing_score,c.certificate_fee_gds,
           p.full_name AS instructor_name,p.professional_title AS instructor_title,p.bio AS instructor_bio,
           p.expertise AS instructor_expertise,p.qualifications AS instructor_qualifications
    FROM courses c
    LEFT JOIN profiles p ON p.id = c.instructor_id AND p.status = 'active'
    WHERE c.slug = ${slug} AND c.publication_status = 'published' LIMIT 1
  ` as unknown as Course[];
  const course = rows[0];
  if (!course) notFound();
  const rawModules = await sql`
    SELECT m.id,m.title,m.description,l.id AS lesson_id,l.title AS lesson_title,
           l.content_type,l.duration_minutes,l.sort_order AS lesson_order
    FROM course_modules m
    LEFT JOIN lessons l ON l.module_id=m.id AND l.is_published=TRUE
    WHERE m.course_id=${course.id}
    ORDER BY m.sort_order,m.title,l.sort_order
  ` as unknown as {id:string;title:string;description:string|null;lesson_id:string|null;lesson_title:string|null;content_type:string|null;duration_minutes:number|null}[];
  const modules:Module[]=[];
  for(const row of rawModules){
    let currentModule=modules.find(item=>item.id===row.id);
    if(!currentModule){currentModule={id:row.id,title:row.title,description:row.description,lessons:[]};modules.push(currentModule);}
    if(row.lesson_id && row.lesson_title) currentModule.lessons.push({id:row.lesson_id,title:row.lesson_title,content_type:row.content_type || "text",duration_minutes:row.duration_minutes});
  }
  const session=await auth.getSession();
  const user=session.data?.user;
  const profileId = user ? await syncStudentProfile({ id: user.id, email: user.email, name: user.name }) : null;
  const enrollmentRows = profileId ? await sql`
    SELECT id, status FROM enrollments
    WHERE course_id = ${course.id} AND student_id = ${profileId}
    LIMIT 1
  ` as unknown as {id:string;status:string}[] : [];
  const alreadyEnrolled = enrollmentRows.length > 0 && enrollmentRows[0].status !== "cancelled";
  const lockedByEarlierCourse = profileId ? (await sql`
    SELECT previous.id
    FROM enrollments previous
    JOIN courses previous_course ON previous_course.id = previous.course_id
    JOIN courses previous_course ON previous_course.id = previous.course_id
    WHERE previous.student_id = ${profileId} AND previous.status = 'active'
      AND (
        ${enrollmentRows[0]?.id ? sql`previous.enrolled_at < (SELECT enrolled_at FROM enrollments WHERE id = ${enrollmentRows[0].id})` : sql`TRUE`}
      )
      AND (
        EXISTS (
          SELECT 1 FROM lessons required_lesson
          JOIN course_modules required_module ON required_module.id = required_lesson.module_id
          LEFT JOIN lesson_progress progress ON progress.lesson_id = required_lesson.id
            AND progress.enrollment_id = previous.id AND progress.completed = TRUE
          WHERE required_module.course_id = previous.course_id
            AND required_lesson.is_published = TRUE AND required_lesson.is_required = TRUE
            AND progress.lesson_id IS NULL
        )
        OR EXISTS (
          SELECT 1 FROM assessments required_assessment
          WHERE required_assessment.course_id = previous.course_id
            AND required_assessment.is_published = TRUE AND required_assessment.is_required = TRUE
            AND NOT EXISTS (
              SELECT 1 FROM assessment_attempts attempt
              WHERE attempt.assessment_id = required_assessment.id
                AND attempt.student_id = previous.student_id AND attempt.passed = TRUE
                AND attempt.score >= GREATEST(80, COALESCE(required_assessment.passing_score, previous_course.passing_score, 80))
            )
        )
      )
    LIMIT 1
  `).length > 0 : false;
  if (lockedByEarlierCourse) {
    return <main className="subpage">
      <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></Link><Link className="nav-cta" href="/student">Mon espace ↗</Link></header>
      <section className="subpage-content">
        <div className="eyebrow">PARCOURS ACADÉMIQUE</div>
        <h1>Formation temporairement verrouillée</h1>
        <p className="sublead">Vous devez terminer la formation précédente avant de pouvoir consulter celle-ci. Validez toutes les leçons obligatoires et les évaluations requises avec au moins 80 %.</p>
        <Link className="primary-btn" href="/student">Reprendre ma formation précédente <span>→</span></Link>
      </section>
    </main>;
  }
  const assessments = profileId && enrollmentRows[0]?.status === "active" ? await sql`
    SELECT a.id, a.title, a.assessment_type, a.passing_score
    FROM assessments a
    JOIN enrollments e ON e.course_id = a.course_id AND e.student_id = ${profileId} AND e.status = 'active'
    WHERE a.course_id = ${course.id} AND a.is_published = TRUE
    ORDER BY a.title
  ` as unknown as {id:string;title:string;assessment_type:string;passing_score:number|null}[] : [];
  return <main className="subpage">
    <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></Link><Link className="nav-cta" href="/courses">Catalogue ↗</Link></header>
    <section className="subpage-content">
      <div className="eyebrow">FORMATION SYNORA ACADEMY</div>
      <h1>{course.title}</h1>
      <p className="sublead">{course.summary || course.description || "Découvrez le programme de cette formation."}</p>
      <div className="course-meta"><span>{course.language.toUpperCase()}</span><span>{course.level === "beginner" ? "Débutant" : course.level === "intermediate" ? "Intermédiaire" : course.level === "advanced" ? "Avancé" : "Tous niveaux"}</span>{course.estimated_hours ? <span>{course.estimated_hours} heures</span> : null}<span>Note minimale : {course.passing_score}%</span><span>Certificat : {course.certificate_fee_gds.toLocaleString("fr-FR")} GDS</span></div>
      <div className="notice"><strong>Information sur le certificat :</strong> les frais de délivrance sont de {Number(course.certificate_fee_gds).toLocaleString("fr-FR")} GDS. Ils sont payables uniquement si vous souhaitez obtenir le certificat, après avoir satisfait aux conditions pédagogiques. Le suivi de la formation et les évaluations ne nécessitent pas l’achat du certificat.</div>{user ? <EnrollButton courseId={course.id} initialEnrolled={alreadyEnrolled}/> : <Link className="primary-btn" href="/auth/sign-in">Connectez-vous pour vous inscrire <span>→</span></Link>}
      {course.instructor_name ? <section className="admin-course-list instructor-public-profile" aria-labelledby="instructor-profile-title"><div className="eyebrow">ÉQUIPE PÉDAGOGIQUE</div><h2 id="instructor-profile-title">Votre formateur</h2><article className="module-editor-card"><div className="module-editor-heading"><div><strong>{course.instructor_name}</strong>{course.instructor_title ? <small>{course.instructor_title}</small> : null}{course.instructor_id ? <Link className="small-action" href={`/instructors/${course.instructor_id}`}>Voir le profil complet →</Link> : null}</div><span className="status-pill">Formateur SYNORA</span></div>{course.instructor_bio ? <p>{course.instructor_bio}</p> : null}{course.instructor_expertise ? <p><strong>Domaines d’expertise :</strong> {course.instructor_expertise}</p> : null}{course.instructor_qualifications ? <p><strong>Diplômes et qualifications :</strong> {course.instructor_qualifications}</p> : null}</article></section> : null}
      <div className="admin-course-list"><div className="eyebrow">PROGRAMME</div><h2>Modules et leçons</h2>
        {modules.length ? modules.map((module,index)=><article className="module-editor-card" key={module.id}><div className="module-editor-heading"><div><strong>{index+1}. {module.title}</strong><small>{module.description || ""}</small></div><span className="status-pill">{module.lessons.length} leçon(s)</span></div>{module.lessons.map(lesson=><Link className="lesson-row" key={lesson.id} href={`/learn/${course.slug}/${lesson.id}`}><span>{lesson.title}</span><small>{lesson.content_type}{lesson.duration_minutes ? ` · ${lesson.duration_minutes} min` : ""} →</small></Link>)}</article>) : <p>Le programme détaillé sera publié prochainement.</p>}
      </div>
      {assessments.length ? <div className="admin-course-list"><div className="eyebrow">ÉVALUATIONS</div><h2>Examens et quiz</h2>
        {assessments.map(item => <article key={item.id}><div><strong>{item.title}</strong><small>{item.assessment_type} · Seuil : {item.passing_score ?? 80}%</small></div><Link className="small-action" href={'/assessments/' + item.id}>Passer l’évaluation</Link></article>)}
      </div> : null}
    </section>
  </main>;
}
