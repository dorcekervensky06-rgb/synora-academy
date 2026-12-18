import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { syncStudentProfile } from "@/lib/profile";

const METHODS = ["NatCash", "MonCash", "Virement", "Autre"] as const;

export async function POST(request: NextRequest) {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) return NextResponse.json({ error: "Connectez-vous pour soumettre un paiement." }, { status: 401 });

  let body: { enrollmentId?: string; paymentMethod?: string; paymentReference?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Données invalides." }, { status: 400 }); }
  if (!body.enrollmentId || !/^[0-9a-f-]{36}$/i.test(body.enrollmentId)) return NextResponse.json({ error: "Inscription non valide." }, { status: 400 });
  if (!METHODS.includes(body.paymentMethod as typeof METHODS[number])) return NextResponse.json({ error: "Mode de paiement non valide." }, { status: 400 });
  const reference = body.paymentReference?.trim();
  if (!reference || reference.length < 4 || reference.length > 120) return NextResponse.json({ error: "Indiquez une référence de transaction valide." }, { status: 400 });

  const profileId = await syncStudentProfile({ id: user.id, email: user.email, name: user.name });
  const sql = getDb();
  const rows = await sql`
    SELECT e.id, e.status, c.certificate_enabled, c.certificate_fee_gds
    FROM enrollments e JOIN courses c ON c.id = e.course_id
    WHERE e.id = ${body.enrollmentId} AND e.student_id = ${profileId}
    LIMIT 1
  `;
  const enrollment = rows[0] as { id: string; status: string; certificate_enabled: boolean; certificate_fee_gds: number } | undefined;
  if (!enrollment || enrollment.status !== "completed" || !enrollment.certificate_enabled) {
    return NextResponse.json({ error: "Cette inscription n’est pas encore admissible au paiement du certificat." }, { status: 409 });
  }
  const existing = await sql`
    SELECT status FROM certificate_payments
    WHERE enrollment_id = ${body.enrollmentId} AND status IN ('pending','verified')
    ORDER BY created_at DESC LIMIT 1
  `;
  if (existing.length) return NextResponse.json({ error: existing[0].status === "verified" ? "Le paiement de ce certificat est déjà validé." : "Un paiement est déjà en attente de vérification." }, { status: 409 });

  const duplicate = await sql`SELECT 1 FROM certificate_payments WHERE payment_reference = ${reference} LIMIT 1`;
  if (duplicate.length) return NextResponse.json({ error: "Cette référence de transaction a déjà été soumise." }, { status: 409 });

  const inserted = await sql`
    INSERT INTO certificate_payments (enrollment_id, amount_gds, payment_method, payment_reference, status)
    VALUES (${body.enrollmentId}, ${enrollment.certificate_fee_gds}, ${body.paymentMethod}, ${reference}, 'pending')
    RETURNING id, amount_gds, payment_method, payment_reference, status, created_at
  `;
  return NextResponse.json({ payment: inserted[0] }, { status: 201 });
}
