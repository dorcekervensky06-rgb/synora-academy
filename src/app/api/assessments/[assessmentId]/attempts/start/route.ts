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
    SELECT a.id
    FROM assessments a
    JOIN courses c ON c.id = a.course_id AND c.publication_status = 'published'
    JOIN enrollments e ON e.course_id = c.id AND e.student_id = ${profileId} AND e.status = 'active'
    WHERE a.id = ${assessmentId} AND a.is_published = TRUE
    LIMIT 1
  `;
  if (!eligible.length) return NextResponse.json({ error: "Évaluation indisponible ou inscription active requise." }, { status: 404 });

  const created = await sql`
    INSERT INTO assessment_attempt_sessions (assessment_id, student_id)
    VALUES (${assessmentId}, ${profileId})
    ON CONFLICT (assessment_id, student_id) DO NOTHING
    RETURNING id, status, started_at
  `;
  if (created.length) return NextResponse.json({ session: created[0] }, { status: 201 });

  const existing = await sql`
    SELECT id, status FROM assessment_attempt_sessions
    WHERE assessment_id = ${assessmentId} AND student_id = ${profileId}
    LIMIT 1
  `;
  if (existing[0]?.status === "in_progress") {
    await sql`
      UPDATE assessment_attempt_sessions
      SET status = 'forfeited', forfeited_at = NOW()
      WHERE id = ${existing[0].id} AND status = 'in_progress'
    `;
    return NextResponse.json({ error: "Cette tentative a été perdue : l’évaluation a déjà été ouverte puis quittée. Contactez votre professeur." }, { status: 409 });
  }
  return NextResponse.json({ error: "Cette évaluation a déjà été soumise ou la tentative a été perdue. Contactez votre professeur." }, { status: 409 });
}
