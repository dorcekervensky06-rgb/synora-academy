import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";

export async function POST(request: NextRequest) {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) return NextResponse.json({ error: "Session requise." }, { status: 401 });

  let body: {
    professionalTitle?: string;
    expertise?: string;
    qualifications?: string;
    experience?: string;
    motivation?: string;
  };
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Données invalides." }, { status: 400 });
  }

  const values = {
    professionalTitle: body.professionalTitle?.trim() || "",
    expertise: body.expertise?.trim() || "",
    qualifications: body.qualifications?.trim() || "",
    experience: body.experience?.trim() || "",
    motivation: body.motivation?.trim() || "",
  };
  if (!values.professionalTitle || !values.expertise || !values.qualifications ||
      !values.experience || !values.motivation) {
    return NextResponse.json({ error: "Tous les champs sont obligatoires." }, { status: 400 });
  }
  if (values.professionalTitle.length > 120 || values.expertise.length > 500 ||
      values.qualifications.length > 1200 || values.experience.length > 2000 ||
      values.motivation.length > 2000) {
    return NextResponse.json({ error: "Un ou plusieurs champs dépassent la longueur autorisée." }, { status: 400 });
  }

  const sql = getDb();
  const profile = await sql`
    SELECT p.id
    FROM profiles p
    WHERE p.auth_user_id = ${user.id} AND p.status = 'active'
      AND NOT EXISTS (
        SELECT 1 FROM profile_roles pr JOIN roles r ON r.id = pr.role_id
        WHERE pr.profile_id = p.id AND r.code = 'instructor'
      )
    LIMIT 1
  `;
  if (!profile.length) return NextResponse.json({ error: "Profil introuvable ou rôle formateur déjà attribué." }, { status: 409 });

  const existing = await sql`
    SELECT id, status FROM instructor_applications
    WHERE profile_id = ${profile[0].id}
    ORDER BY submitted_at DESC LIMIT 1
  `;
  if (existing[0]?.status === "pending") {
    return NextResponse.json({ error: "Votre candidature est déjà en cours d’examen." }, { status: 409 });
  }
  if (existing[0]?.status === "approved") {
    return NextResponse.json({ error: "Votre candidature a déjà été approuvée." }, { status: 409 });
  }

  const rows = await sql`
    INSERT INTO instructor_applications
      (profile_id, professional_title, expertise, qualifications, experience, motivation)
    VALUES
      (${profile[0].id}, ${values.professionalTitle}, ${values.expertise},
       ${values.qualifications}, ${values.experience}, ${values.motivation})
    RETURNING id, status, submitted_at
  `;
  return NextResponse.json({ application: rows[0] }, { status: 201 });
}
