import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { syncStudentProfile } from "@/lib/profile";

const METHODS = ["NatCash", "MonCash"] as const;
const MAX_FILE_BYTES = 1.5 * 1024 * 1024;

function validReceipt(dataUrl: string) {
  const match = /^data:(image\/(?:jpeg|png|webp)|application\/pdf);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) return false;
  const bytes = Buffer.from(match[2], "base64");
  if (!bytes.length || bytes.length > MAX_FILE_BYTES) return false;
  if (match[1] === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (match[1] === "image/png") return bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  if (match[1] === "image/webp") return bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
  return bytes.toString("ascii", 0, 4) === "%PDF";
}

export async function POST(request: NextRequest) {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) return NextResponse.json({ error: "Connectez-vous pour soumettre un paiement." }, { status: 401 });

  let body: { enrollmentId?: string; paymentMethod?: string; paymentReference?: string; payerName?: string; payerPhone?: string; proofDataUrl?: string; proofFileName?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Données invalides." }, { status: 400 }); }
  if (!body.enrollmentId || !/^[0-9a-f-]{36}$/i.test(body.enrollmentId)) return NextResponse.json({ error: "Inscription non valide." }, { status: 400 });
  if (!METHODS.includes(body.paymentMethod as typeof METHODS[number])) return NextResponse.json({ error: "Choisissez NatCash ou MonCash." }, { status: 400 });

  const payerName = body.payerName?.trim();
  if (!payerName || payerName.length < 3 || payerName.length > 120) return NextResponse.json({ error: "Indiquez le nom complet du payeur." }, { status: 400 });
  const payerPhone = body.payerPhone?.replace(/[\s()-]/g, "");
  if (!payerPhone || !/^(?:\+?509)?\d{8}$/.test(payerPhone)) return NextResponse.json({ error: "Indiquez un numéro haïtien valide (8 chiffres, avec ou sans +509)." }, { status: 400 });
  const reference = body.paymentReference?.trim() || null;
  if (reference && (reference.length < 4 || reference.length > 120)) return NextResponse.json({ error: "La référence doit contenir entre 4 et 120 caractères." }, { status: 400 });
  if (!body.proofDataUrl || !validReceipt(body.proofDataUrl)) return NextResponse.json({ error: "Ajoutez un reçu valide (JPG, PNG, WEBP ou PDF, 1,5 Mo maximum)." }, { status: 400 });
  const proofContentType = body.proofDataUrl.slice(5, body.proofDataUrl.indexOf(";"));
  const proofFileName = (body.proofFileName || "recu-paiement").replace(/[^\p{L}\p{N}._-]/gu, "_").slice(0, 120);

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

  if (reference) {
    const duplicate = await sql`SELECT 1 FROM certificate_payments WHERE payment_reference = ${reference} LIMIT 1`;
    if (duplicate.length) return NextResponse.json({ error: "Cette référence de transaction a déjà été soumise." }, { status: 409 });
  }

  let inserted;
  try {
    inserted = await sql`
      INSERT INTO certificate_payments
        (enrollment_id, amount_gds, payment_method, payment_reference, payer_name, payer_phone, proof_data_url, proof_content_type, proof_file_name, status)
      VALUES
        (${body.enrollmentId}, ${enrollment.certificate_fee_gds}, ${body.paymentMethod}, ${reference}, ${payerName}, ${payerPhone}, ${body.proofDataUrl}, ${proofContentType}, ${proofFileName}, 'pending')
      RETURNING id, amount_gds, payment_method, payment_reference, status, created_at
    `;
  } catch (error) {
    const code = typeof error === "object" && error !== null && "code" in error
      ? (error as { code?: string }).code
      : undefined;
    if (code === "23505") {
      return NextResponse.json({ error: "Une demande active existe déjà pour cette inscription ou cette référence de transaction." }, { status: 409 });
    }
    throw error;
  }
  return NextResponse.json({ payment: inserted[0] }, { status: 201 });
}
