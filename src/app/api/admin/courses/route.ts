import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { auth } from "@/lib/auth/server";

async function hasAdminAccess() {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) return false;
  const sql = getDb();
  const rows = await sql`
    SELECT 1
    FROM profiles p
    JOIN profile_roles pr ON pr.profile_id = p.id
    JOIN roles r ON r.id = pr.role_id
    WHERE p.auth_user_id = ${user.id}
      AND p.status = 'active'
      AND r.code IN ('admin', 'super_admin')
    LIMIT 1
  `;
  return rows.length > 0;
}

export async function POST(request: NextRequest) {
  if (!(await hasAdminAccess())) return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  let body: { title?: string; summary?: string; categoryId?: string; language?: string; level?: string; passingScore?: number; certificateFeeGds?: number };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Données invalides." }, { status: 400 }); }

  const title = body.title?.trim();
  const summary = body.summary?.trim() || null;
  const categoryId = body.categoryId;
  const language = body.language || "fr";
  const level = body.level || "beginner";
  const passingScore = Number(body.passingScore ?? 80);
  const certificateFeeGds = Number(body.certificateFeeGds ?? 250);

  if (!title || title.length > 180 || !categoryId) return NextResponse.json({ error: "Le titre et la catégorie sont obligatoires." }, { status: 400 });
  if (!["fr", "ht", "en", "es"].includes(language)) return NextResponse.json({ error: "Langue non prise en charge." }, { status: 400 });
  if (!["beginner", "intermediate", "advanced", "all_levels"].includes(level)) return NextResponse.json({ error: "Niveau non valide." }, { status: 400 });
  if (!Number.isFinite(passingScore) || passingScore < 0 || passingScore > 100) return NextResponse.json({ error: "La note minimale doit être entre 0 et 100." }, { status: 400 });
  if (!Number.isFinite(certificateFeeGds) || certificateFeeGds < 0) return NextResponse.json({ error: "Les frais du certificat ne peuvent pas être négatifs." }, { status: 400 });

  const slug = title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + crypto.randomUUID().slice(0, 8);
  const sql = getDb();
  const rows = await sql`
    INSERT INTO courses (title, slug, summary, category_id, language, level, delivery_type, publication_status, passing_score, certificate_fee_gds)
    VALUES (${title}, ${slug}, ${summary}, ${categoryId}, ${language}, ${level}, 'synora', 'draft', ${passingScore}, ${certificateFeeGds})
    RETURNING id, title, slug, publication_status, passing_score, certificate_fee_gds, created_at
  `;
  return NextResponse.json({ course: rows[0] }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  if (!(await hasAdminAccess())) return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  let body: { id?: string; status?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Données invalides." }, { status: 400 }); }
  if (!body.id || !["draft", "published", "archived"].includes(body.status || "")) {
    return NextResponse.json({ error: "Identifiant ou statut non valide." }, { status: 400 });
  }

  const sql = getDb();
  const found = await sql`
    SELECT c.id, c.delivery_type, c.partner_distribution_authorized, p.agreement_status
    FROM courses c LEFT JOIN partners p ON p.id = c.partner_id
    WHERE c.id = ${body.id} LIMIT 1
  `;
  if (!found.length) return NextResponse.json({ error: "Cours introuvable." }, { status: 404 });
  const course = found[0];
  if (body.status === "published") {
    const contentRows = await sql`
      SELECT COUNT(*)::int AS lesson_count
      FROM lessons l
      JOIN course_modules m ON m.id = l.module_id
      WHERE m.course_id = ${body.id} AND l.is_published = TRUE
    `;
    if (contentRows[0].lesson_count < 1) {
      return NextResponse.json({ error: "Publiez au moins une leçon avant de publier cette formation." }, { status: 409 });
    }
  }
  if (body.status === "published" && course.delivery_type !== "synora" &&
      (course.partner_distribution_authorized !== true || course.agreement_status !== "approved")) {
    return NextResponse.json({ error: "Ce cours partenaire ne peut pas être publié sans accord de diffusion approuvé." }, { status: 409 });
  }

  const rows = await sql`
    UPDATE courses
    SET publication_status = ${body.status},
        published_at = CASE WHEN ${body.status} = 'published' THEN COALESCE(published_at, NOW()) ELSE published_at END,
        updated_at = NOW()
    WHERE id = ${body.id}
    RETURNING id, title, slug, publication_status
  `;
  return NextResponse.json({ course: rows[0] });
}
