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
  if (!(await hasAdminAccess())) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }

  let body: { title?: string; summary?: string; categoryId?: string; language?: string; level?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Données invalides." }, { status: 400 });
  }

  const title = body.title?.trim();
  const summary = body.summary?.trim() || null;
  const categoryId = body.categoryId;
  const language = body.language || "fr";
  const level = body.level || "beginner";

  if (!title || title.length > 180 || !categoryId) {
    return NextResponse.json({ error: "Le titre et la catégorie sont obligatoires." }, { status: 400 });
  }
  if (!["fr", "ht", "en", "es"].includes(language)) {
    return NextResponse.json({ error: "Langue non prise en charge." }, { status: 400 });
  }
  if (!["beginner", "intermediate", "advanced", "all_levels"].includes(level)) {
    return NextResponse.json({ error: "Niveau non valide." }, { status: 400 });
  }

  const slug = title.toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + crypto.randomUUID().slice(0, 8);

  const sql = getDb();
  const rows = await sql`
    INSERT INTO courses (title, slug, summary, category_id, language, level, delivery_type, publication_status)
    VALUES (${title}, ${slug}, ${summary}, ${categoryId}, ${language}, ${level}, 'synora', 'draft')
    RETURNING id, title, slug, publication_status, created_at
  `;
  return NextResponse.json({ course: rows[0] }, { status: 201 });
}
