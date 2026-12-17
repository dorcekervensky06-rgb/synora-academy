import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";

async function requireAdminAccess() {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) return false;
  const sql = getDb();
  const rows = await sql`
    SELECT 1 FROM profiles p
    JOIN profile_roles pr ON pr.profile_id = p.id
    JOIN roles r ON r.id = pr.role_id
    WHERE p.auth_user_id = ${user.id} AND p.status = 'active'
      AND r.code IN ('admin', 'super_admin')
    LIMIT 1
  `;
  return rows.length > 0;
}

export async function POST(request: NextRequest) {
  if (!(await requireAdminAccess())) return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  let body: { email?: string; courseId?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Données invalides." }, { status: 400 }); }
  const email = body.email?.trim().toLowerCase();
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !body.courseId) {
    return NextResponse.json({ error: "Saisissez l’adresse e-mail du compte formateur et choisissez une formation." }, { status: 400 });
  }
  const sql = getDb();
  const rows = await sql`
    WITH selected_profile AS MATERIALIZED (
      SELECT id, email FROM profiles WHERE LOWER(email) = ${email} AND status = 'active' LIMIT 1
    ),
    selected_course AS MATERIALIZED (
      SELECT id FROM courses WHERE id = ${body.courseId} LIMIT 1
    ),
    granted AS (
      INSERT INTO profile_roles (profile_id, role_id)
      SELECT p.id, r.id FROM selected_profile p CROSS JOIN roles r
      WHERE r.code = 'instructor'
        AND EXISTS (SELECT 1 FROM selected_course)
      ON CONFLICT (profile_id, role_id) DO NOTHING
      RETURNING profile_id
    ),
    assigned AS (
      UPDATE courses
      SET instructor_id = (SELECT id FROM selected_profile)
      WHERE id IN (SELECT id FROM selected_course)
        AND EXISTS (SELECT 1 FROM selected_profile)
      RETURNING id
    )
    SELECT p.email, c.id AS course_id, c.title AS course_title
    FROM selected_profile p
    JOIN courses c ON c.id = (SELECT id FROM assigned)
  `;
  if (!rows.length) return NextResponse.json({ error: "Compte actif introuvable ou formation invalide. Le formateur doit d’abord créer son compte." }, { status: 404 });
  return NextResponse.json({ assignment: rows[0] }, { status: 201 });
}
