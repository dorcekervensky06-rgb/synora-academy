import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";

async function getAdminProfileId() {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) return null;
  const sql = getDb();
  const rows = await sql`
    SELECT p.id FROM profiles p
    JOIN profile_roles pr ON pr.profile_id = p.id
    JOIN roles r ON r.id = pr.role_id
    WHERE p.auth_user_id = ${user.id} AND p.status = 'active'
      AND r.code IN ('admin','super_admin') LIMIT 1
  `;
  const profileId = rows[0]?.id;
  return typeof profileId === "string" ? profileId : null;
}

export async function GET() {
  if (!(await getAdminProfileId())) return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  const sql = getDb();
  const rows = await sql`
    SELECT cp.id, cp.enrollment_id, cp.amount_gds, cp.payment_method, cp.payment_reference,
           cp.payer_name, cp.payer_phone, cp.proof_file_name, cp.status, cp.created_at, cp.verified_at,
           p.full_name, p.email, c.title AS course_title
    FROM certificate_payments cp
    JOIN enrollments e ON e.id = cp.enrollment_id
    JOIN profiles p ON p.id = e.student_id
    JOIN courses c ON c.id = e.course_id
    ORDER BY CASE cp.status WHEN 'pending' THEN 0 ELSE 1 END, cp.created_at DESC
    LIMIT 300
  `;
  return NextResponse.json({ payments: rows });
}

export async function PATCH(request: NextRequest) {
  const adminId = await getAdminProfileId();
  if (!adminId) return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  let body: { paymentId?: string; decision?: "verified" | "rejected" };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Données invalides." }, { status: 400 }); }
  if (!body.paymentId || !/^[0-9a-f-]{36}$/i.test(body.paymentId) || !["verified","rejected"].includes(body.decision || "")) {
    return NextResponse.json({ error: "Décision ou paiement non valide." }, { status: 400 });
  }
  const sql = getDb();
  const rows = await sql`
    UPDATE certificate_payments cp
    SET status = ${body.decision},
        verified_by = CASE WHEN ${body.decision} = 'verified' THEN ${adminId}::uuid ELSE NULL END,
        verified_at = CASE WHEN ${body.decision} = 'verified' THEN NOW() ELSE NULL END
    WHERE cp.id = ${body.paymentId} AND cp.status = 'pending'
      AND EXISTS (
        SELECT 1 FROM enrollments e JOIN courses c ON c.id = e.course_id
        WHERE e.id = cp.enrollment_id AND e.status = 'completed'
          AND c.certificate_enabled = TRUE AND cp.amount_gds = c.certificate_fee_gds
      )
    RETURNING id, status, verified_at
  `;
  if (!rows.length) return NextResponse.json({ error: "Paiement introuvable, déjà traité ou non conforme au montant du certificat." }, { status: 409 });
  return NextResponse.json({ payment: rows[0] });
}
