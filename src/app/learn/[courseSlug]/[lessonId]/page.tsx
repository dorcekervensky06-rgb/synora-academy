import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { syncStudentProfile } from "@/lib/profile";
import { MarkLessonComplete } from "@/components/mark-lesson-complete";
import { BookQuestions } from "@/components/book-questions";

export const dynamic = "force-dynamic";

type LessonRow={id:string;title:string;content_type:string;content_url:string|null;body:string|null;duration_minutes:number|null;course_id:string;course_title:string;course_slug:string;enrollment_id:string|null;completed:boolean};

export default async function LessonPage({params}:{params:Promise<{courseSlug:string;lessonId:string}>}){
  const {courseSlug,lessonId}=await params;
  const {data}=await auth.getSession();
  const user=data?.user;
  if(!user) redirect("/auth/sign-in");
  const profileId=await syncStudentProfile({id:user.id,email:user.email,name:user.name});
  const sql=getDb();
  const rows=await sql`
    SELECT l.id,l.title,l.content_type,l.content_url,l.body,l.duration_minutes,
           c.id AS course_id,c.title AS course_title,c.slug AS course_slug,e.id AS enrollment_id,
           COALESCE(lp.completed,FALSE) AS completed
    FROM lessons l
    JOIN course_modules m ON m.id=l.module_id
    JOIN courses c ON c.id=m.course_id
    LEFT JOIN enrollments e ON e.course_id=c.id AND e.student_id=${profileId} AND e.status IN ('active','completed')
    LEFT JOIN lesson_progress lp ON lp.lesson_id=l.id AND lp.enrollment_id=e.id
    WHERE l.id=${lessonId} AND c.slug=${courseSlug}
      AND l.is_published=TRUE AND c.publication_status='published'
      AND (e.id IS NOT NULL OR c.instructor_id = ${profileId})
    LIMIT 1
  ` as unknown as LessonRow[];
  const lesson=rows[0];
  if(!lesson) notFound();
  const lockedByEarlierCourse = lesson.enrollment_id ? await sql`
    SELECT previous.id
    FROM enrollments current_enrollment
    JOIN enrollments previous ON previous.student_id = current_enrollment.student_id
      AND previous.enrolled_at < current_enrollment.enrolled_at AND previous.status = 'active'
    JOIN courses previous_course ON previous_course.id = previous.course_id
    WHERE current_enrollment.id = ${lesson.enrollment_id}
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
  ` : [];
  if (lockedByEarlierCourse.length) redirect("/student");
  return <main className="subpage">
    <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></Link><Link className="nav-cta" href={`/courses/${courseSlug}`}>Retour au cours ↗</Link></header>
    <section className="subpage-content">
      <div className="eyebrow">{lesson.course_title}</div>
      <h1>{lesson.title}</h1>
      <p className="sublead">{lesson.duration_minutes ? `${lesson.duration_minutes} minutes` : "Leçon pédagogique"}</p>
      {lesson.content_type==="text" || lesson.content_type==="quiz" ? <article className="lesson-content-body">{lesson.body || "Le contenu de cette leçon sera ajouté prochainement."}</article> : lesson.content_url ? <div className="notice">Cette leçon utilise un contenu externe. <a href={lesson.content_url} target="_blank" rel="noreferrer">Ouvrir le contenu ↗</a></div> : <div className="notice">Le contenu de cette leçon sera ajouté prochainement.</div>}
      {lesson.content_type === "document" ? <BookQuestions lessonId={lesson.id} /> : null}
      {lesson.enrollment_id ? <MarkLessonComplete lessonId={lesson.id} initialCompleted={lesson.completed}/> : <div className="notice">Mode formateur : vous consultez ce document pour répondre aux questions des apprenants.</div>}
      <p><Link href={`/courses/${courseSlug}`}>← Retour au programme</Link></p>
    </section>
  </main>;
}
