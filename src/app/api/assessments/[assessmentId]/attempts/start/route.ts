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
    SELECT a.id, GREATEST(80, COALESCE(a.passing_score, c.passing_score, 80)) AS passing_score
    FROM assessments a
    JOIN courses c ON c.id = a.course_id AND c.publication_status = 'published'
    JOIN enrollments e ON e.course_id = c.id AND e.student_id = ${profileId} AND e.status = 'active'
    WHERE a.id = ${assessmentId} AND a.is_published = TRUE
    LIMIT 1
  `;
  if (!eligible.length) return NextResponse.json({ error: "Évaluation indisponible ou inscription active requise." }, { status: 404 });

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
