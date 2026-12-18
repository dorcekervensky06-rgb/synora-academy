import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";

async function isAdmin() {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) return false;
  const sql = getDb();
  const rows = await sql`
    SELECT 1 FROM profiles p
    JOIN profile_roles pr ON pr.profile_id = p.id
    JOIN roles r ON r.id = pr.role_id
    WHERE p.auth_user_id = ${user.id} AND p.status = 'active'
      AND r.code IN ('admin','super_admin') LIMIT 1
  `;
  return rows.length > 0;
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Reçu introuvable." }, { status: 404 });
  const sql = getDb();
  const rows = await sql`
    SELECT proof_data_url, proof_content_type, proof_file_name
    FROM certificate_payments WHERE id = ${id} LIMIT 1
  `;
  const row = rows[0] as { proof_data_url: string | null; proof_content_type: string | null; proof_file_name: string | null } | undefined;
  if (!row?.proof_data_url || !row.proof_content_type) return NextResponse.json({ error: "Aucun reçu disponible." }, { status: 404 });
  const encoded = row.proof_data_url.split(",")[1] || "";
  const bytes = Buffer.from(encoded, "base64");
  if (!bytes.length || bytes.length > 1.5 * 1024 * 1024) return NextResponse.json({ error: "Fichier non valide." }, { status: 422 });
  const safeName = (row.proof_file_name || "recu").replace(/[^\p{L}\p{N}._-]/gu, "_");
  return new NextResponse(bytes, {
    headers: {
      "Content-Type": row.proof_content_type,
      "Content-Disposition": `inline; filename="${safeName}"`,
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
