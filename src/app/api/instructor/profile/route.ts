import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";

const languages = new Set(["fr", "ht", "en", "es"]);

async function instructorUser() {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) return null;
  const sql = getDb();
  const rows = await sql`
    SELECT p.id, p.email
    FROM profiles p
    JOIN profile_roles pr ON pr.profile_id = p.id
    JOIN roles r ON r.id = pr.role_id
    WHERE p.auth_user_id = ${user.id} AND p.status = 'active'
      AND r.code = 'instructor'
    LIMIT 1
  `;
  return rows[0] ?? null;
}

export async function PUT(request: NextRequest) {
  const instructor = await instructorUser();
  if (!instructor) return NextResponse.json({ error: "Accès formateur requis." }, { status: 403 });
  let body: {
    preferredLanguage?: string;
    professionalTitle?: string;
    bio?: string;
    expertise?: string;
    qualifications?: string;
  };
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Données invalides." }, { status: 400 });
  }
  const values = {
    preferredLanguage: body.preferredLanguage,
    professionalTitle: body.professionalTitle?.trim() || null,
    bio: body.bio?.trim() || null,
    expertise: body.expertise?.trim() || null,
    qualifications: body.qualifications?.trim() || null,
  };
  if (!values.preferredLanguage || !languages.has(values.preferredLanguage)) {
    return NextResponse.json({ error: "Choisissez une langue valide." }, { status: 400 });
  }
  if ((values.professionalTitle?.length || 0) > 120 || (values.bio?.length || 0) > 1200 ||
      (values.expertise?.length || 0) > 500 || (values.qualifications?.length || 0) > 1000) {
    return NextResponse.json({ error: "Un ou plusieurs champs dépassent la longueur autorisée." }, { status: 400 });
  }

  const sql = getDb();
  const rows = await sql`
    UPDATE profiles
    SET preferred_language = ${values.preferredLanguage},
        professional_title = ${values.professionalTitle},
        bio = ${values.bio},
        expertise = ${values.expertise},
        qualifications = ${values.qualifications},
        updated_at = NOW()
    WHERE id = ${instructor.id} AND status = 'active'
    RETURNING email, full_name, preferred_language, professional_title, bio, expertise, qualifications
  `;
  if (!rows.length) return NextResponse.json({ error: "Profil formateur introuvable." }, { status: 404 });
  return NextResponse.json({ profile: rows[0] });
}
