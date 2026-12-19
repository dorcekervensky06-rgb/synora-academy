import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";

async function hasAdminAccess() {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) return false;
  const sql = getDb();
  const rows = await sql`
    SELECT 1 FROM profiles p
    JOIN profile_roles pr ON pr.profile_id = p.id
    JOIN roles r ON r.id = pr.role_id
    WHERE p.auth_user_id = ${user.id} AND p.status = 'active'
      AND r.code IN ('admin', 'super_admin') LIMIT 1
  `;
  return rows.length > 0;
}

export async function POST(request: NextRequest) {
  if (!(await hasAdminAccess())) return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  let body: { enrollmentId?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Données invalides." }, { status: 400 }); }
  if (!body.enrollmentId || !/^[0-9a-f-]{36}$/i.test(body.enrollmentId)) return NextResponse.json({ error: "Inscription non valide." }, { status: 400 });

  const sql = getDb();
  const eligible = await sql`
    SELECT e.id AS enrollment_id, p.full_name AS recipient_name, c.title AS course_title, cr.recipient_email
    FROM enrollments e JOIN profiles p ON p.id = e.student_id JOIN courses c ON c.id = e.course_id
    JOIN certificate_requests cr ON cr.enrollment_id = e.id AND cr.status IN ('pending','reviewing')
    WHERE e.id = ${body.enrollmentId} AND e.status = 'completed' AND c.certificate_enabled = TRUE
      AND NOT EXISTS (
        SELECT 1 FROM lessons l JOIN course_modules m ON m.id = l.module_id
        LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.enrollment_id = e.id
        WHERE m.course_id = c.id AND l.is_published = TRUE AND l.is_required = TRUE AND COALESCE(lp.completed, FALSE) = FALSE
      )
      AND NOT EXISTS (
        SELECT 1 FROM assessments a WHERE a.course_id = c.id AND a.is_published = TRUE AND a.is_required = TRUE
          AND NOT EXISTS (
            SELECT 1 FROM assessment_attempts aa
            WHERE aa.assessment_id = a.id AND aa.student_id = e.student_id AND aa.passed = TRUE
              AND aa.score >= COALESCE(a.passing_score, c.passing_score)
              AND aa.submitted_at = (SELECT MAX(aa2.submitted_at) FROM assessment_attempts aa2 WHERE aa2.assessment_id = a.id AND aa2.student_id = e.student_id)
          )
      )
      AND EXISTS (SELECT 1 FROM certificate_payments cp WHERE cp.enrollment_id = e.id AND cp.status = 'verified' AND cp.amount_gds = c.certificate_fee_gds)
    LIMIT 1
  `;
  if (!eligible.length) return NextResponse.json({ error: "Inscription non éligible : vérifiez les leçons, les évaluations requises et le paiement du certificat." }, { status: 409 });

  const code = "SYN-" + crypto.randomUUID().replace(/-/g, "").slice(0, 16).toUpperCase();
  const verificationUrl = new URL("/certificates/" + code, request.nextUrl.origin).toString();
  const rows = await sql`
    INSERT INTO certificates (enrollment_id, certificate_code, recipient_name, recipient_email, course_title, verification_status, qr_verification_url)
    VALUES (${body.enrollmentId}, ${code}, ${eligible[0].recipient_name}, ${eligible[0].recipient_email}, ${eligible[0].course_title}, 'valid', ${verificationUrl})
    ON CONFLICT (enrollment_id) DO NOTHING
    RETURNING certificate_code, recipient_name, course_title, issued_at, verification_status, qr_verification_url
  `;
  if (!rows.length) return NextResponse.json({ error: "Un certificat existe déjà pour cette inscription." }, { status: 409 });
  await sql`
    UPDATE certificate_requests
    SET status = 'issued', reviewed_at = NOW(), issued_certificate_code = ${code}
    WHERE enrollment_id = ${body.enrollmentId} AND status IN ('pending','reviewing')
  `;
  return NextResponse.json({ certificate: rows[0] }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  if (!(await hasAdminAccess())) return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  let body: { certificateCode?: string; status?: "valid" | "revoked"; action?: "mark_delivered" | "reject_request"; enrollmentId?: string; reviewNote?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Données invalides." }, { status: 400 }); }
  if (!body.certificateCode) return NextResponse.json({ error: "Code de certificat manquant." }, { status: 400 });
  const sql = getDb();

  if (body.action === "reject_request") {
    if (!body.enrollmentId || !/^[0-9a-f-]{36}$/i.test(body.enrollmentId)) return NextResponse.json({ error: "Inscription non valide." }, { status: 400 });
    const note = (body.reviewNote || "").trim();
    if (note.length < 10 || note.length > 500) return NextResponse.json({ error: "Le motif doit contenir entre 10 et 500 caractères." }, { status: 400 });
    const { data } = await auth.getSession();
    const user = data?.user;
    if (!user) return NextResponse.json({ error: "Session expirée." }, { status: 401 });
    const profiles = await sql`SELECT id FROM profiles WHERE auth_user_id = ${user.id} AND status = 'active' LIMIT 1`;
    if (!profiles.length) return NextResponse.json({ error: "Profil administrateur introuvable." }, { status: 403 });
    const rejected = await sql`
      UPDATE certificate_requests
      SET status = 'rejected', review_note = ${note}, reviewed_by = ${profiles[0].id}, reviewed_at = NOW()
      WHERE enrollment_id = ${body.enrollmentId} AND status IN ('pending', 'reviewing')
      RETURNING id, status, review_note, reviewed_at
    `;
    if (!rejected.length) return NextResponse.json({ error: "Demande introuvable ou déjà traitée." }, { status: 409 });
    return NextResponse.json({ request: rejected[0] });
  }

  if (body.action === "mark_delivered") {
    const { data } = await auth.getSession();
    const user = data?.user;
    if (!user) return NextResponse.json({ error: "Session expirée." }, { status: 401 });
    const profiles = await sql`SELECT id FROM profiles WHERE auth_user_id = ${user.id} AND status = 'active' LIMIT 1`;
    if (!profiles.length) return NextResponse.json({ error: "Profil administrateur introuvable." }, { status: 403 });
    const delivered = await sql`
      UPDATE certificate_requests
      SET delivered_at = NOW(), delivered_by = ${profiles[0].id}
      WHERE issued_certificate_code = ${body.certificateCode}
        AND status = 'issued' AND delivered_at IS NULL
      RETURNING issued_certificate_code, delivered_at
    `;
    if (!delivered.length) return NextResponse.json({ error: "Demande introuvable ou transmission déjà enregistrée." }, { status: 409 });
    return NextResponse.json({ request: delivered[0] });
  }
  if (!["valid", "revoked"].includes(body.status || "")) return NextResponse.json({ error: "Statut non valide." }, { status: 400 });
  const rows = await sql`
    UPDATE certificates SET verification_status = ${body.status}
    WHERE certificate_code = ${body.certificateCode}
    RETURNING certificate_code, verification_status
  `;
  if (!rows.length) return NextResponse.json({ error: "Certificat introuvable." }, { status: 404 });
  return NextResponse.json({ certificate: rows[0] });
}
