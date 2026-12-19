import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";

const languages = new Set(["fr", "ht", "en", "es"]);

export async function GET() {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) return NextResponse.json({ error: "Session requise." }, { status: 401 });
  const sql = getDb();
  const rows = await sql`
    SELECT id, email, full_name, preferred_language
    FROM profiles
    WHERE auth_user_id = ${user.id} AND status = 'active'
    LIMIT 1
  `;
  if (!rows.length) return NextResponse.json({ error: "Profil introuvable." }, { status: 404 });
  return NextResponse.json({ profile: rows[0] });
}

export async function PUT(request: NextRequest) {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) return NextResponse.json({ error: "Session requise." }, { status: 401 });

  let body: { preferredLanguage?: string; fullName?: string };
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Données invalides." }, { status: 400 });
  }
  if ("fullName" in body) {
    return NextResponse.json({ error: "Le nom du compte est définitif après l’inscription et ne peut pas être modifié." }, { status: 403 });
  }
  const preferredLanguage = body.preferredLanguage;
  if (!preferredLanguage || !languages.has(preferredLanguage)) {
    return NextResponse.json({ error: "Choisissez une langue valide." }, { status: 400 });
  }

  const sql = getDb();
  const rows = await sql`
    UPDATE profiles
    SET preferred_language = ${preferredLanguage}, updated_at = NOW()
    WHERE auth_user_id = ${user.id} AND status = 'active'
    RETURNING id, email, full_name, preferred_language
  `;
  if (!rows.length) return NextResponse.json({ error: "Profil introuvable." }, { status: 404 });
  return NextResponse.json({ profile: rows[0] });
}
