import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { syncStudentProfile } from "@/lib/profile";

export async function POST(request: NextRequest, { params }: { params: Promise<{ assessmentId: string }> }) {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) return NextResponse.json({ error: "Connectez-vous pour passer cette évaluation." }, { status: 401 });
  const { assessmentId } = await params;
  let body: { answers?: Record<string, number> };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Données invalides." }, { status: 400 }); }
  if (!body.answers || typeof body.answers !== "object" || Array.isArray(body.answers)) {
    return NextResponse.json({ error: "Réponses non valides." }, { status: 400 });
  }

  const profileId = await syncStudentProfile({ id: user.id, email: user.email, name: user.name });
  const sql = getDb();
  const assessmentRows = await sql`
    SELECT a.id, GREATEST(80, COALESCE(a.passing_score, c.passing_score, 80)) AS passing_score, a.course_id
    FROM assessments a
    JOIN enrollments e ON e.course_id = a.course_id AND e.student_id = ${profileId} AND e.status = 'active'
    JOIN courses c ON c.id = a.course_id AND c.publication_status = 'published'
    WHERE a.id = ${assessmentId} AND a.is_published = TRUE
      AND NOT EXISTS (
        SELECT 1 FROM enrollments current_enrollment
        JOIN enrollments previous ON previous.student_id = current_enrollment.student_id
          AND previous.enrolled_at < current_enrollment.enrolled_at AND previous.status = 'active'
        JOIN courses previous_course ON previous_course.id = previous.course_id
        WHERE current_enrollment.course_id = a.course_id
          AND current_enrollment.student_id = ${profileId}
          AND (
            EXISTS (
              SELECT 1 FROM lessons required_lesson
              JOIN course_modules required_module ON required_module.id = required_lesson.module_id
              LEFT JOIN lesson_progress progress ON progress.enrollment_id = previous.id
                AND progress.lesson_id = required_lesson.id AND progress.completed = TRUE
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
      )
    LIMIT 1
  `;
  if (!assessmentRows.length) return NextResponse.json({ error: "Évaluation indisponible ou inscription active requise." }, { status: 404 });

  const questions = await sql`
    SELECT id, correct_option_index, points, options
    FROM assessment_questions WHERE assessment_id = ${assessmentId} ORDER BY sort_order, id
  `;
  if (!questions.length) return NextResponse.json({ error: "Cette évaluation ne contient pas encore de questions." }, { status: 409 });
  if (Object.keys(body.answers).length !== questions.length) return NextResponse.json({ error: "Répondez à toutes les questions." }, { status: 400 });

  let earned = 0;
  let possible = 0;
  const normalizedAnswers: Record<string, number> = {};
  for (const question of questions) {
    const answer = body.answers[question.id];
    const options = question.options as string[];
    if (!Number.isInteger(answer) || answer < 0 || answer >= options.length) {
      return NextResponse.json({ error: "Une réponse sélectionnée n’est pas valide." }, { status: 400 });
    }
    normalizedAnswers[question.id] = answer;
    const points = Number(question.points);
    possible += points;
    if (answer === Number(question.correct_option_index)) earned += points;
  }
  const score = Math.round((earned / possible) * 10000) / 100;
  const passed = score >= Number(assessmentRows[0].passing_score);
  const saved = await sql`
    WITH claimed AS (
      UPDATE assessment_attempt_sessions
      SET status = 'submitted', submitted_at = NOW()
      WHERE assessment_id = ${assessmentId}
        AND student_id = ${profileId}
        AND status = 'in_progress'
      RETURNING id
    ),
    inserted AS (
      INSERT INTO assessment_attempts (assessment_id, student_id, score, passed, answers)
      SELECT ${assessmentId}, ${profileId}, ${score}, ${passed}, ${JSON.stringify(normalizedAnswers)}::jsonb
      FROM claimed
      RETURNING id, score, passed, submitted_at
    )
    SELECT * FROM inserted
  `;
  if (!saved.length) return NextResponse.json({ error: "Aucune tentative active. L’évaluation a été quittée ou déjà soumise." }, { status: 409 });
  await sql`
    UPDATE enrollments e
    SET status = 'completed', completed_at = COALESCE(e.completed_at, NOW())
    WHERE e.student_id = ${profileId} AND e.course_id = ${assessmentRows[0].course_id}
      AND e.status = 'active'
      AND NOT EXISTS (
        SELECT 1 FROM lessons required_lesson
        JOIN course_modules required_module ON required_module.id = required_lesson.module_id
        LEFT JOIN lesson_progress progress ON progress.enrollment_id = e.id
          AND progress.lesson_id = required_lesson.id AND progress.completed = TRUE
        WHERE required_module.course_id = e.course_id
          AND required_lesson.is_published = TRUE AND required_lesson.is_required = TRUE
          AND progress.lesson_id IS NULL
      )
      AND NOT EXISTS (
        SELECT 1 FROM assessments required_assessment
        JOIN courses c ON c.id = required_assessment.course_id
        WHERE required_assessment.course_id = e.course_id
          AND required_assessment.is_published = TRUE AND required_assessment.is_required = TRUE
          AND NOT EXISTS (
            SELECT 1 FROM assessment_attempts attempt
            WHERE attempt.assessment_id = required_assessment.id
              AND attempt.student_id = e.student_id AND attempt.passed = TRUE
              AND attempt.score >= GREATEST(80, COALESCE(required_assessment.passing_score, c.passing_score, 80))
          )
      )
  `;
  return NextResponse.json({ attempt: saved[0], score, passed, passingScore: Number(assessmentRows[0].passing_score) }, { status: 201 });
}
