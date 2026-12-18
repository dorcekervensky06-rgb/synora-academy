import Link from "next/link";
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
    <style jsx global>{`
      .print-page{min-height:100vh;background:#edf5f9;padding:28px;color:#12364d;font-family:Arial,sans-serif}
      .print-actions{max-width:1000px;margin:0 auto 18px;display:flex;justify-content:space-between;align-items:center;font-size:13px}
      .print-certificate-button{border:0;background:#167db5;color:white;padding:12px 18px;border-radius:4px;font-weight:700;cursor:pointer}
      .print-sheet{max-width:1000px;min-height:700px;margin:auto;background:#fff;padding:28px;box-shadow:0 8px 35px #173f551c}
      .print-frame{min-height:644px;border:8px double #9bcde7;padding:55px 65px;text-align:center;display:flex;flex-direction:column;align-items:center;position:relative}
      .print-brand{font-size:18px;font-weight:800;letter-spacing:4px;color:#12364d}.print-brand b{color:#288fc4}
      .print-kicker{margin-top:55px;font-size:11px;letter-spacing:5px;color:#488eb4;font-weight:700}
      .print-frame h1{font:700 42px Georgia,serif;margin:16px 0 30px;color:#12364d}.print-frame h1 em{color:#288fc4;font-style:normal}
      .print-intro{font:16px Georgia,serif;color:#506d7e;margin:12px 0}
      .print-recipient{font:700 34px Georgia,serif;color:#12364d;border-bottom:1px solid #b6d9eb;padding:0 25px 12px;margin:8px 0 16px}
      .print-course{font:700 25px Georgia,serif;color:#167db5;margin:12px 0}
      .print-body{font:14px Georgia,serif;color:#506d7e}
      .print-signature-row{display:grid;grid-template-columns:1fr 130px 1fr;gap:30px;align-items:end;width:100%;margin-top:auto;padding-top:65px}
      .print-signature-row>div:first-child,.print-signature-row>div:last-child{display:flex;flex-direction:column;align-items:center;gap:7px}
      .print-line{width:100%;border-top:1px solid #829eae;margin-bottom:5px}
      .print-signature-row small{font-size:10px;color:#607d8e}.print-signature-row strong{font-size:11px}
      .print-seal{width:105px;height:105px;border:3px double #288fc4;border-radius:50%;display:grid;align-content:center;font-size:13px;font-weight:800;color:#167db5;line-height:1.2;transform:rotate(-8deg)}
      .print-seal span{font-size:9px;letter-spacing:2px}
      .print-validation{width:100%;border-top:1px solid #dceaf2;margin-top:35px;padding-top:12px;display:flex;justify-content:space-between;font-size:9px;letter-spacing:1px;color:#55778b}
      .print-verify{font-size:9px;color:#8299a7;margin-top:12px;overflow-wrap:anywhere}
      @media(max-width:650px){.print-page{padding:8px}.print-sheet{padding:10px}.print-frame{padding:25px 14px;min-height:620px}.print-frame h1{font-size:30px}.print-recipient{font-size:24px}.print-signature-row{grid-template-columns:1fr 85px 1fr;gap:8px}.print-seal{width:75px;height:75px;font-size:10px}}
      @media print{@page{size:A4 landscape;margin:10mm}.print-page{padding:0;background:#fff}.print-actions{display:none!important}.print-sheet{max-width:none;min-height:0;padding:0;box-shadow:none}.print-frame{min-height:175mm;page-break-inside:avoid}.print-frame h1{font-size:38px}}
    `}</style>
  </main>;
}
