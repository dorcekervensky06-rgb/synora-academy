import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";

async function getAssessmentManager() {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) return null;
  const sql = getDb();
  const rows = await sql`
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
  return rows[0] || null;
}

export async function POST(request: NextRequest) {
  const manager = await getAssessmentManager();
  if (!manager || (!manager.is_admin && !manager.is_instructor)) return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  let body: { courseId?: string; title?: string; assessmentType?: string; passingScore?: number; isRequired?: boolean };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Données invalides." }, { status: 400 }); }
  const title = body.title?.trim();
  const score = Number(body.passingScore);
  if (!body.courseId || !title || title.length > 180 || !["quiz", "assignment", "final"].includes(body.assessmentType || "") || !Number.isFinite(score) || score < 0 || score > 100) {
    return NextResponse.json({ error: "Vérifiez le cours, le titre, le type et le seuil de réussite." }, { status: 400 });
  }
  const sql = getDb();
  const rows = await sql`
    INSERT INTO assessments (course_id, title, assessment_type, passing_score, is_required, is_published)
    SELECT c.id, ${title}, ${body.assessmentType}, ${score}, ${body.isRequired !== false}, FALSE
    FROM courses c
    WHERE c.id = ${body.courseId}
      AND (${manager.is_admin} = TRUE OR ( ${manager.is_instructor} = TRUE AND c.instructor_id = ${manager.id}))
    RETURNING id, course_id, title, assessment_type, passing_score, is_required, is_published
  `;
  if (!rows.length) return NextResponse.json({ error: "Formation introuvable ou vous n’êtes pas son formateur." }, { status: 404 });
  return NextResponse.json({ assessment: rows[0] }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const manager = await getAssessmentManager();
  if (!manager || (!manager.is_admin && !manager.is_instructor)) return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  let body: { assessmentId?: string; isPublished?: boolean };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Données invalides." }, { status: 400 }); }
  if (!body.assessmentId || typeof body.isPublished !== "boolean") {
    return NextResponse.json({ error: "Identifiant ou statut invalide." }, { status: 400 });
  }
  const sql = getDb();
  const owned = await sql`
    SELECT a.id FROM assessments a JOIN courses c ON c.id = a.course_id
    WHERE a.id = ${body.assessmentId}
      AND (${manager.is_admin} = TRUE OR ( ${manager.is_instructor} = TRUE AND c.instructor_id = ${manager.id}))
    LIMIT 1
  `;
  if (!owned.length) return NextResponse.json({ error: "Évaluation introuvable ou accès non autorisé." }, { status: 404 });
  if (body.isPublished) {
    const questionRows = await sql`
      SELECT COUNT(*)::int AS question_count
      FROM assessment_questions WHERE assessment_id = ${body.assessmentId}
    `;
    if (Number(questionRows[0]?.question_count ?? 0) < 1) {
      return NextResponse.json({ error: "Ajoutez au moins une question avant de publier cette évaluation." }, { status: 409 });
    }
  }
  const rows = await sql`
    UPDATE assessments SET is_published = ${body.isPublished}
    WHERE id = ${body.assessmentId}
    RETURNING id, course_id, title, assessment_type, passing_score, is_required, is_published
  `;
  if (!rows.length) return NextResponse.json({ error: "Évaluation introuvable." }, { status: 404 });
  return NextResponse.json({ assessment: rows[0] });
}
