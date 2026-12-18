import Link from "next/link";
import "./print.css";
import { getDb } from "@/lib/db";
import { PrintCertificateButton } from "@/components/print-certificate-button";

export const dynamic = "force-dynamic";

type Certificate = {
  certificate_code: string;
  recipient_name: string;
  course_title: string;
  issued_at: string;
  verification_status: "valid" | "revoked";
  qr_verification_url: string | null;
};

export default async function PrintableCertificatePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const sql = getDb();
  const rows = await sql`
    SELECT certificate_code, recipient_name, course_title, issued_at, verification_status, qr_verification_url
    FROM certificates WHERE certificate_code = ${code} LIMIT 1
  ` as unknown as Certificate[];
  const certificate = rows[0];

  if (!certificate) return <main className="print-page"><div className="print-actions"><Link href="/admin/certificates">Retour</Link></div><section className="print-sheet"><h1>Certificat introuvable</h1><p>Ce code ne correspond à aucun certificat enregistré.</p></section></main>;

  return <main className="print-page">
    <div className="print-actions"><Link href="/admin/certificates">← Administration</Link><PrintCertificateButton /></div>
    <section className="print-sheet">
      <div className="print-frame">
        <div className="print-brand">SYNORA <b>ACADEMY</b></div>
        <div className="print-kicker">ATTESTATION DE RÉUSSITE</div>
        <h1>Certificat de <em>formation</em></h1>
        <p className="print-intro">SYNORA Academy atteste que</p>
        <h2 className="print-recipient">{certificate.recipient_name}</h2>
        <p className="print-intro">a satisfait aux exigences académiques de la formation</p>
        <h3 className="print-course">{certificate.course_title}</h3>
        <p className="print-body">et a rempli les conditions de validation prévues pour ce cours.</p>
        <div className="print-signature-row">
          <div><div className="print-line"></div><small>Administration académique</small></div>
          <div className="print-seal">SYNORA<br/><span>ACADEMY</span></div>
          <div><div className="print-line"></div><small>Date d’émission</small><strong>{new Date(certificate.issued_at).toLocaleDateString("fr-FR")}</strong></div>
        </div>
        <div className="print-validation">
          <span>CODE : {certificate.certificate_code}</span>
          <span>{certificate.verification_status === "valid" ? "STATUT : VALIDE" : "STATUT : RÉVOQUÉ"}</span>
        </div>
        <p className="print-verify">Vérification d’authenticité : {certificate.qr_verification_url || ("/certificates/" + certificate.certificate_code)}</p>
      </div>
    </section>

  </main>;
}
