import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";

async function getAdminProfile() {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) return null;
  const sql = getDb();
  const rows = await sql`
    SELECT p.id
    FROM profiles p
    JOIN profile_roles pr ON pr.profile_id = p.id
    JOIN roles r ON r.id = pr.role_id
    WHERE p.auth_user_id = ${user.id} AND p.status = 'active'
      AND r.code IN ('admin', 'super_admin')
    LIMIT 1
  `;
  return rows[0] ?? null;
}

export async function GET() {
  if (!(await getAdminProfile())) return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  const sql = getDb();
  const applications = await sql`
    SELECT a.id, a.professional_title, a.expertise, a.qualifications,
           a.experience, a.motivation, a.status, a.submitted_at,
           a.reviewed_at, a.review_note, p.full_name, p.email
    FROM instructor_applications a
    JOIN profiles p ON p.id = a.profile_id
    ORDER BY CASE WHEN a.status = 'pending' THEN 0 ELSE 1 END, a.submitted_at DESC
    LIMIT 100
  `;
  return NextResponse.json({ applications });
}

export async function PATCH(request: NextRequest) {
  const admin = await getAdminProfile();
  if (!admin) return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  let body: { applicationId?: string; decision?: string; reviewNote?: string };
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Données invalides." }, { status: 400 });
  }
  if (!body.applicationId || !/^[0-9a-f-]{36}$/i.test(body.applicationId) ||
      !["approved", "rejected"].includes(body.decision || "")) {
    return NextResponse.json({ error: "Décision ou candidature invalide." }, { status: 400 });
  }
  const note = body.reviewNote?.trim() || null;
  if ((note?.length || 0) > 1000) return NextResponse.json({ error: "La note dépasse 1 000 caractères." }, { status: 400 });

  const sql = getDb();
  const rows = await sql`
    WITH reviewed AS (
      UPDATE instructor_applications
      SET status = ${body.decision}, reviewed_at = NOW(),
          reviewed_by = ${admin.id}, review_note = ${note}
      WHERE id = ${body.applicationId} AND status = 'pending'
      RETURNING profile_id, status
    ),
    granted AS (
      INSERT INTO profile_roles (profile_id, role_id)
      SELECT reviewed.profile_id, roles.id
      FROM reviewed CROSS JOIN roles
      WHERE reviewed.status = 'approved' AND roles.code = 'instructor'
      ON CONFLICT (profile_id, role_id) DO NOTHING
      RETURNING profile_id
    )
    SELECT p.email, p.full_name, reviewed.status
    FROM reviewed JOIN profiles p ON p.id = reviewed.profile_id
  `;
  if (!rows.length) return NextResponse.json({ error: "Candidature introuvable ou déjà traitée." }, { status: 409 });
  return NextResponse.json({ result: rows[0] });
}
