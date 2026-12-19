import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { syncStudentProfile } from "@/lib/profile";

export async function POST(request: Request) {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user?.email) return NextResponse.json({ error: "Connectez-vous avec une adresse e-mail pour demander votre certificat." }, { status: 401 });

  let body: { enrollmentId?: string; email?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Données invalides." }, { status: 400 }); }
  if (!body.enrollmentId || !/^[0-9a-f-]{36}$/i.test(body.enrollmentId)) return NextResponse.json({ error: "Inscription non valide." }, { status: 400 });
  const email = body.email?.trim().toLowerCase();
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Indiquez une adresse e-mail valide." }, { status: 400 });
  if (email !== user.email.trim().toLowerCase()) return NextResponse.json({ error: "Utilisez l’adresse e-mail de votre compte SYNORA Academy. Pour la modifier, mettez d’abord à jour votre compte." }, { status: 400 });

  const profileId = await syncStudentProfile({ id: user.id, email: user.email, name: user.name });
  const sql = getDb();
  const eligible = await sql`
    SELECT e.id, e.status, c.certificate_enabled, c.certificate_fee_gds
    FROM enrollments e JOIN courses c ON c.id = e.course_id
    WHERE e.id = ${body.enrollmentId} AND e.student_id = ${profileId}
      AND e.status = 'completed' AND c.certificate_enabled = TRUE
      AND NOT EXISTS (
        SELECT 1 FROM lessons l JOIN course_modules m ON m.id = l.module_id
        LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.enrollment_id = e.id
        WHERE m.course_id = c.id AND l.is_published = TRUE AND l.is_required = TRUE
          AND COALESCE(lp.completed, FALSE) = FALSE
      )
      AND NOT EXISTS (
        SELECT 1 FROM assessments a WHERE a.course_id = c.id AND a.is_published = TRUE AND a.is_required = TRUE
          AND NOT EXISTS (
            SELECT 1 FROM assessment_attempts aa
            WHERE aa.assessment_id = a.id AND aa.student_id = e.student_id AND aa.passed = TRUE
              AND aa.score >= COALESCE(a.passing_score, c.passing_score)
              AND aa.submitted_at = (
                SELECT MAX(aa2.submitted_at) FROM assessment_attempts aa2
                WHERE aa2.assessment_id = a.id AND aa2.student_id = e.student_id
              )
          )
      )
      AND EXISTS (
        SELECT 1 FROM certificate_payments cp
        WHERE cp.enrollment_id = e.id AND cp.status = 'verified'
          AND cp.amount_gds = c.certificate_fee_gds
      )
    LIMIT 1
  `;
  if (!eligible.length) return NextResponse.json({ error: "Votre dossier n’est pas encore complet. Les leçons, évaluations et le paiement doivent être validés." }, { status: 409 });

  const existing = await sql`SELECT status FROM certificate_requests WHERE enrollment_id = ${body.enrollmentId} LIMIT 1`;
  if (existing.length && existing[0].status !== "rejected") {
    return NextResponse.json({ error: "Une demande existe déjà pour ce cours." }, { status: 409 });
  }
  if (existing.length && existing[0].status === "rejected") {
    const rows = await sql`
      UPDATE certificate_requests
      SET status = 'pending', recipient_email = ${email}, requested_at = NOW(),
          review_note = NULL, reviewed_by = NULL, reviewed_at = NULL
      WHERE enrollment_id = ${body.enrollmentId} AND status = 'rejected'
      RETURNING id, status, requested_at, recipient_email
    `;
    if (!rows.length) return NextResponse.json({ error: "La demande a déjà été modifiée. Actualisez votre espace apprenant." }, { status: 409 });
    return NextResponse.json({ request: rows[0] }, { status: 201 });
  }

  try {
    const rows = await sql`
      INSERT INTO certificate_requests (enrollment_id, student_id, recipient_email)
      VALUES (${body.enrollmentId}, ${profileId}, ${email})
      RETURNING id, status, requested_at, recipient_email
    `;
    return NextResponse.json({ request: rows[0] }, { status: 201 });
  } catch (error) {
    const code = typeof error === "object" && error !== null && "code" in error ? (error as {code?:string}).code : undefined;
    if (code === "23505") return NextResponse.json({ error: "Une demande existe déjà pour cette inscription." }, { status: 409 });
    throw error;
  }
}
