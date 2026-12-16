import Link from "next/link";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

type Certificate = {
  certificate_code: string;
  recipient_name: string;
  course_title: string;
  issued_at: string;
  verification_status: string;
};

export default async function CertificateVerificationPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const sql = getDb();
  const rows = await sql`
    SELECT certificate_code, recipient_name, course_title, issued_at, verification_status
    FROM certificates
    WHERE certificate_code = ${code}
    LIMIT 1
  ` as unknown as Certificate[];
  const certificate = rows[0];

  return (
    <main className="subpage">
      <header className="topbar">
        <Link className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></Link>
        <Link className="nav-cta" href="/courses">Catalogue ↗</Link>
      </header>
      <section className="subpage-content">
        <div className="eyebrow">VÉRIFICATION OFFICIELLE</div>
        <h1>Authenticité du <em>certificat.</em></h1>
        {certificate ? (
          <article className="module-editor-card">
            <span className="status-pill">{certificate.verification_status === "valid" ? "Certificat valide" : "Certificat révoqué"}</span>
            <h2>{certificate.course_title}</h2>
            <p><strong>Titulaire :</strong> {certificate.recipient_name}</p>
            <p><strong>Code :</strong> {certificate.certificate_code}</p>
            <p><strong>Date d’émission :</strong> {new Date(certificate.issued_at).toLocaleDateString("fr-FR")}</p>
            <p className="notice">{certificate.verification_status === "valid" ? "Ce code correspond à un certificat enregistré dans la base officielle de SYNORA Academy." : "Ce certificat figure dans le registre, mais son statut est révoqué."}</p>
          </article>
        ) : (
          <div className="empty-state">
            <h2>Certificat introuvable</h2>
            <p>Aucun certificat ne correspond à ce code dans le registre SYNORA Academy. Vérifiez l’orthographe du code.</p>
          </div>
        )}
        <p><Link href="/">← Retour à SYNORA Academy</Link></p>
      </section>
    </main>
  );
}
