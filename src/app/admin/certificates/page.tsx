import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { getDb } from "@/lib/db";
import { CertificateIssuer } from "@/components/certificate-issuer";

export const dynamic = "force-dynamic";

type CertificateRow = { certificate_code: string; recipient_name: string; recipient_email: string | null; course_title: string; issued_at: string; verification_status: "valid" | "revoked"; delivered_at: string | null };
type EligibleEnrollment = { enrollment_id: string; full_name: string; course_title: string; recipient_email: string };

export default async function AdminCertificatesPage() {
  const user = await requireAdmin();
  const sql = getDb();
  const [certificateRows, eligibleRows] = await Promise.all([
    sql`SELECT c.certificate_code, c.recipient_name, c.recipient_email, c.course_title, c.issued_at, c.verification_status, cr.delivered_at
         FROM certificates c LEFT JOIN certificate_requests cr ON cr.issued_certificate_code = c.certificate_code
         ORDER BY c.issued_at DESC LIMIT 200`,
    sql`SELECT e.id AS enrollment_id, p.full_name, c.title AS course_title, cr.recipient_email
         FROM enrollments e
         JOIN profiles p ON p.id = e.student_id
         JOIN courses c ON c.id = e.course_id
         JOIN certificate_requests cr ON cr.enrollment_id = e.id AND cr.status IN ('pending','reviewing')
         WHERE e.status = 'completed'
           AND c.certificate_enabled = TRUE
           AND NOT EXISTS (SELECT 1 FROM certificates x WHERE x.enrollment_id = e.id)
           AND NOT EXISTS (
             SELECT 1
             FROM lessons l
             JOIN course_modules m ON m.id = l.module_id
             LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.enrollment_id = e.id
             WHERE m.course_id = c.id
               AND l.is_published = TRUE
               AND l.is_required = TRUE
               AND COALESCE(lp.completed, FALSE) = FALSE
           )
           AND NOT EXISTS (
             SELECT 1
             FROM assessments a
             WHERE a.course_id = c.id
               AND a.is_published = TRUE
               AND a.is_required = TRUE
               AND NOT EXISTS (
                 SELECT 1
                 FROM assessment_attempts aa
                 WHERE aa.assessment_id = a.id
                   AND aa.student_id = e.student_id
                   AND aa.passed = TRUE
                   AND aa.score >= COALESCE(a.passing_score, c.passing_score)
                   AND aa.submitted_at = (
                     SELECT MAX(aa2.submitted_at)
                     FROM assessment_attempts aa2
                     WHERE aa2.assessment_id = a.id
                       AND aa2.student_id = e.student_id
                   )
               )
           )
           AND EXISTS (
             SELECT 1
             FROM certificate_payments cp
             WHERE cp.enrollment_id = e.id
               AND cp.status = 'verified'
               AND cp.amount_gds = c.certificate_fee_gds
           )
         ORDER BY e.completed_at DESC NULLS LAST
         LIMIT 200`
  ]);
  const certificates = certificateRows as unknown as CertificateRow[];
  const eligible = eligibleRows as unknown as EligibleEnrollment[];
  return <main className="subpage">
    <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></Link><Link className="nav-cta" href="/admin">Administration ↗</Link></header>
    <section className="subpage-content">
      <div className="eyebrow">GESTION DES CERTIFICATS</div>
      <h1>Registre des <em>certificats.</em></h1>
      <p className="sublead">Connecté en tant que {user.email}. Chaque demande est examinée individuellement : identité du compte, adresse e-mail, parcours, évaluations et paiement confirmé. Le certificat ne peut être émis qu’après cette vérification.</p>
      <CertificateIssuer enrollments={eligible} issuedCertificates={certificates} />
      <div className="admin-course-list"><h2>Certificats émis ({certificates.length})</h2>
        {certificates.length ? certificates.map((item) => <article key={item.certificate_code}>
          <div><strong>{item.course_title}</strong><small>{item.recipient_name} · {item.certificate_code} · {item.verification_status === "valid" ? "Valide" : "Révoqué"}</small><small>Adresse de réception : {item.recipient_email || "Non renseignée"}</small><small>{item.delivered_at ? "Transmis le " + new Date(item.delivered_at).toLocaleString("fr-FR") : "En attente de transmission"}</small></div>
          <Link className="small-action" href={`/certificates/${item.certificate_code}`}>Vérifier</Link>
        </article>) : <p>Aucun certificat émis pour le moment.</p>}
      </div>
    </section>
  </main>;
}
