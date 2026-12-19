import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";

export async function POST(request: NextRequest, { params }: { params: Promise<{ assessmentId: string }> }) {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  const { assessmentId } = await params;
  const sql = getDb();
  const access = await sql`
    SELECT p.id,
      BOOL_OR(r.code IN ('admin', 'super_admin')) AS is_admin,
      BOOL_OR(r.code = 'instructor') AS is_instructor
    FROM profiles p
    JOIN profile_roles pr ON pr.profile_id = p.id
    JOIN roles r ON r.id = pr.role_id
    WHERE p.auth_user_id = ${user.id} AND p.status = 'active'
    GROUP BY p.id
    LIMIT 1
  `;
  const manager = access[0];
  if (!manager || (!manager.is_admin && !manager.is_instructor)) return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });

  let body: { questionText?: string; options?: string[]; correctOptionIndex?: number; points?: number };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Données invalides." }, { status: 400 }); }
  const questionText = body.questionText?.trim();
  const options = body.options?.map(option => option.trim());
  const correct = Number(body.correctOptionIndex);
  const points = Number(body.points ?? 1);
  if (!questionText || questionText.length > 1500 || !options || options.length < 2 || options.length > 6 ||
      options.some(option => !option || option.length > 500) || !Number.isInteger(correct) ||
      correct < 0 || correct >= options.length || !Number.isFinite(points) || points <= 0 || points > 1000) {
    return NextResponse.json({ error: "Vérifiez la question, les réponses, la bonne réponse et le barème." }, { status: 400 });
  }
  const rows = await sql`
    INSERT INTO assessment_questions (assessment_id, question_text, options, correct_option_index, points, sort_order)
    SELECT a.id, ${questionText}, ${JSON.stringify(options)}::jsonb, ${correct}, ${points},
      COALESCE((SELECT MAX(q.sort_order) + 1 FROM assessment_questions q WHERE q.assessment_id = a.id), 1)
    FROM assessments a
    JOIN courses c ON c.id = a.course_id
    WHERE a.id = ${assessmentId}
      AND (${manager.is_admin} = TRUE OR (${manager.is_instructor} = TRUE AND c.instructor_id = ${manager.id}))
    RETURNING id, assessment_id, question_text, options, points, sort_order
  `;
  if (!rows.length) return NextResponse.json({ error: "Évaluation introuvable ou accès non autorisé." }, { status: 404 });
  return NextResponse.json({ question: rows[0] }, { status: 201 });
}
