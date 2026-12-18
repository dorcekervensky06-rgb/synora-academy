import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { syncStudentProfile } from "@/lib/profile";

export async function POST(_request: Request, { params }: { params: Promise<{ assessmentId: string }> }) {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) return NextResponse.json({ error: "Connectez-vous pour passer cette évaluation." }, { status: 401 });
  const { assessmentId } = await params;
  const profileId = await syncStudentProfile({ id: user.id, email: user.email, name: user.name });
  const sql = getDb();

  const eligible = await sql`
    SELECT a.id, e.id AS enrollment_id, GREATEST(80, COALESCE(a.passing_score, c.passing_score, 80)) AS passing_score
    FROM assessments a
    JOIN courses c ON c.id = a.course_id AND c.publication_status = 'published'
    JOIN enrollments e ON e.course_id = c.id AND e.student_id = ${profileId} AND e.status = 'active'
    WHERE a.id = ${assessmentId} AND a.is_published = TRUE
    LIMIT 1
  `;
  if (!eligible.length) return NextResponse.json({ error: "Évaluation indisponible ou inscription active requise." }, { status: 404 });
  const lockedByEarlierCourse = await sql`
    SELECT previous.id
    FROM enrollments current_enrollment
    JOIN enrollments previous ON previous.student_id = current_enrollment.student_id
      AND previous.enrolled_at < current_enrollment.enrolled_at AND previous.status = 'active'
    JOIN courses previous_course ON previous_course.id = previous.course_id
    WHERE current_enrollment.id = ${eligible[0].enrollment_id}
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
  `;
  if (lockedByEarlierCourse.length) return NextResponse.json({ error: "Terminez la formation précédente avant d’accéder à cette évaluation." }, { status: 403 });

  const passed = await sql`
    SELECT 1 FROM assessment_attempts
    WHERE assessment_id = ${assessmentId} AND student_id = ${profileId}
      AND passed = TRUE AND score >= ${Number(eligible[0].passing_score)}
    LIMIT 1
  `;
  if (passed.length) return NextResponse.json({ error: "Vous avez déjà atteint le seuil de réussite de 80 %. Cette évaluation est validée." }, { status: 409 });

  const active = await sql`
    SELECT id FROM assessment_attempt_sessions
    WHERE assessment_id = ${assessmentId} AND student_id = ${profileId} AND status = 'in_progress'
    LIMIT 1
  `;
  if (active.length) return NextResponse.json({ error: "Une tentative est déjà ouverte. Reprenez-la sans actualiser ni quitter la page." }, { status: 409 });

  const created = await sql`
    INSERT INTO assessment_attempt_sessions (assessment_id, student_id, status)
    VALUES (${assessmentId}, ${profileId}, 'in_progress')
    RETURNING id, status, started_at
  `;
  return NextResponse.json({ session: created[0], passingScore: Number(eligible[0].passing_score) }, { status: 201 });
}
