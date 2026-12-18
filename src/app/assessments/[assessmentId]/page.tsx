import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { syncStudentProfile } from "@/lib/profile";
import { AssessmentPlayer } from "@/components/assessment-player";

export const dynamic = "force-dynamic";

type Assessment = { id: string; title: string; assessment_type: string; passing_score: number | null; course_passing_score: number; course_title: string; course_slug: string };
type Question = { id: string; question_text: string; options: string[]; points: number };

export default async function AssessmentPage({ params }: { params: Promise<{ assessmentId: string }> }) {
  const { assessmentId } = await params;
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) redirect("/auth/sign-in");
  const profileId = await syncStudentProfile({ id: user.id, email: user.email, name: user.name });
  const sql = getDb();
  const rows = await sql`
    SELECT a.id, a.title, a.assessment_type, a.passing_score, c.passing_score AS course_passing_score, c.title AS course_title, c.slug AS course_slug
    FROM assessments a
    JOIN courses c ON c.id = a.course_id
    JOIN enrollments e ON e.course_id = c.id AND e.student_id = ${profileId} AND e.status = 'active'
    WHERE a.id = ${assessmentId} AND a.is_published = TRUE AND c.publication_status = 'published'
    LIMIT 1
  ` as unknown as Assessment[];
  const assessment = rows[0];
  if (!assessment) notFound();
  const passingScore = Math.max(80, Number(assessment.passing_score ?? assessment.course_passing_score ?? 80));
  const questions = await sql`
    SELECT id, question_text, options, points
    FROM assessment_questions WHERE assessment_id = ${assessmentId}
    ORDER BY sort_order, id
  ` as unknown as Question[];

  return <main className="subpage">
    <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></Link><span className="nav-cta">Évaluation en cours</span></header>
    <section className="subpage-content">
      <div className="eyebrow">ÉVALUATION · {assessment.course_title}</div>
      <h1>{assessment.title}</h1>
      <p className="sublead">Répondez à toutes les questions. Le résultat sera calculé côté serveur et enregistré dans votre dossier. Quitter ou actualiser cette page invalide votre tentative.</p>
      <div className="course-meta"><span>{questions.length} question(s)</span><span>Seuil de réussite : {passingScore}%</span></div>
      {questions.length ? <AssessmentPlayer assessmentId={assessment.id} questions={questions} passingScore={passingScore} courseUrl={`/courses/${assessment.course_slug}`} /> : <div className="notice">Cette évaluation ne contient pas encore de questions.</div>}
    </section>
  </main>;
}
