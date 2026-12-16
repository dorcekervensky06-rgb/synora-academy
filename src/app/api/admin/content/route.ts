import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";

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

  let body: {
    type?: "module" | "lesson";
    courseId?: string;
    moduleId?: string;
    title?: string;
    description?: string;
    contentType?: string;
    contentUrl?: string;
    lessonBody?: string;
    durationMinutes?: number | null;
    isRequired?: boolean;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Données invalides." }, { status: 400 });
  }

  const title = body.title?.trim();
  if (!title || title.length > 180) {
    return NextResponse.json({ error: "Le titre est obligatoire (180 caractères maximum)." }, { status: 400 });
  }

  const sql = getDb();

  if (body.type === "module") {
    if (!body.courseId) {
      return NextResponse.json({ error: "Sélectionnez une formation." }, { status: 400 });
    }
    const rows = await sql`
      INSERT INTO course_modules (course_id, title, description, sort_order)
      SELECT c.id, ${title}, ${body.description?.trim() || null},
             COALESCE((SELECT MAX(m.sort_order) + 1 FROM course_modules m WHERE m.course_id = c.id), 1)
      FROM courses c
      WHERE c.id = ${body.courseId}
      RETURNING id, course_id, title, description, sort_order
    `;
    if (!rows.length) return NextResponse.json({ error: "Formation introuvable." }, { status: 404 });
    return NextResponse.json({ module: rows[0] }, { status: 201 });
  }

  if (body.type === "lesson") {
    if (!body.moduleId) {
      return NextResponse.json({ error: "Sélectionnez un module." }, { status: 400 });
    }
    const contentType = body.contentType || "text";
    if (!["text", "video", "document", "external_link", "quiz"].includes(contentType)) {
      return NextResponse.json({ error: "Type de leçon non valide." }, { status: 400 });
    }
    const duration = body.durationMinutes == null ? null : Number(body.durationMinutes);
    if (duration !== null && (!Number.isInteger(duration) || duration < 1 || duration > 1440)) {
      return NextResponse.json({ error: "La durée doit être comprise entre 1 et 1440 minutes." }, { status: 400 });
    }
    const contentUrl = body.contentUrl?.trim() || null;
    if (["video", "document", "external_link"].includes(contentType) && !contentUrl) {
      return NextResponse.json({ error: "Ajoutez l’URL du contenu pour ce type de leçon." }, { status: 400 });
    }
    if (["video", "document", "external_link"].includes(contentType) && contentUrl) {
      try {
        const parsed = new URL(contentUrl);
        if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("invalid protocol");
      } catch {
        return NextResponse.json({ error: "Le lien doit être une URL HTTP ou HTTPS valide." }, { status: 400 });
      }
    }
    const rows = await sql`
      INSERT INTO lessons (
        module_id, title, content_type, content_url, body,
        duration_minutes, is_required, sort_order, is_published
      )
      SELECT m.id, ${title}, ${contentType}, ${contentUrl},
             ${body.lessonBody?.trim() || null}, ${duration},
             ${body.isRequired !== false},
             COALESCE((SELECT MAX(l.sort_order) + 1 FROM lessons l WHERE l.module_id = m.id), 1),
             FALSE
      FROM course_modules m
      WHERE m.id = ${body.moduleId}
      RETURNING id, module_id, title, content_type, content_url, body,
                duration_minutes, is_required, sort_order, is_published
    `;
    if (!rows.length) return NextResponse.json({ error: "Module introuvable." }, { status: 404 });
    return NextResponse.json({ lesson: rows[0] }, { status: 201 });
  }

  return NextResponse.json({ error: "Type de contenu non valide." }, { status: 400 });
}


export async function PATCH(request: NextRequest) {
  if (!(await hasAdminAccess())) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  }

  let body: { lessonId?: string; isPublished?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Données invalides." }, { status: 400 });
  }

  if (!body.lessonId || typeof body.isPublished !== "boolean") {
    return NextResponse.json({ error: "Identifiant ou statut de leçon non valide." }, { status: 400 });
  }

  const sql = getDb();
  const rows = await sql`
    UPDATE lessons
    SET is_published = ${body.isPublished}
    WHERE id = ${body.lessonId}
    RETURNING id, module_id, title, content_type, content_url, body,
              duration_minutes, is_required, sort_order, is_published
  `;
  if (!rows.length) {
    return NextResponse.json({ error: "Leçon introuvable." }, { status: 404 });
  }
  return NextResponse.json({ lesson: rows[0] });
}
