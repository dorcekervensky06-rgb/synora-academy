import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";

const languages = new Set(["fr", "ht", "en", "es"]);

async function currentProfile() {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) return null;
  const sql = getDb();
  const rows = await sql`
    SELECT id, email, full_name, preferred_language
    FROM profiles
    WHERE auth_user_id = ${user.id} AND status = 'active'
    LIMIT 1
  `;
  return rows[0] ?? null;
}

export async function GET() {
  const profile = await currentProfile();
  if (!profile) return NextResponse.json({ error: "Session requise." }, { status: 401 });
  return NextResponse.json({ profile });
}

export async function PUT(request: NextRequest) {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) return NextResponse.json({ error: "Session requise." }, { status: 401 });

  let body: { fullName?: string; preferredLanguage?: string };
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Données invalides." }, { status: 400 });
  }

  const fullName = body.fullName?.trim();
  const preferredLanguage = body.preferredLanguage;
  if (!fullName || fullName.length < 2 || fullName.length > 120) {
    return NextResponse.json({ error: "Le nom doit contenir entre 2 et 120 caractères." }, { status: 400 });
  }
  if (!preferredLanguage || !languages.has(preferredLanguage)) {
    return NextResponse.json({ error: "Choisissez une langue valide." }, { status: 400 });
  }

  const sql = getDb();
  const rows = await sql`
    UPDATE profiles
    SET full_name = ${fullName},
        preferred_language = ${preferredLanguage},
        updated_at = NOW()
    WHERE auth_user_id = ${user.id} AND status = 'active'
    RETURNING id, email, full_name, preferred_language
  `;
  if (!rows.length) return NextResponse.json({ error: "Profil introuvable." }, { status: 404 });
  return NextResponse.json({ profile: rows[0] });
}
