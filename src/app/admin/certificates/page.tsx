import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { getDb } from "@/lib/db";
import { CertificateIssuer } from "@/components/certificate-issuer";

export const dynamic = "force-dynamic";

export default async function AdminCertificatesPage() {
  const user = await requireAdmin();
  const sql = getDb();
  const [certificates, eligible] = await Promise.all([
    sql`SELECT certificate_code, recipient_name, course_title, issued_at, verification_status
         FROM certificates ORDER BY issued_at DESC LIMIT 200`,
    sql`SELECT e.id AS enrollment_id, p.full_name, c.title AS course_title
         FROM enrollments e JOIN profiles p ON p.id = e.student_id JOIN courses c ON c.id = e.course_id
         WHERE e.status = 'completed' AND c.certificate_enabled = TRUE
           AND NOT EXISTS (SELECT 1 FROM certificates x WHERE x.enrollment_id = e.id)
         ORDER BY e.completed_at DESC NULLS LAST LIMIT 200`
  ]);
  return <main className="subpage">
    <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></Link><Link className="nav-cta" href="/admin">Administration ↗</Link></header>
    <section className="subpage-content">
      <div className="eyebrow">GESTION DES CERTIFICATS</div>
      <h1>Registre des <em>certificats.</em></h1>
      <p className="sublead">Connecté en tant que {user.email}. L’émission vérifie automatiquement les prérequis pédagogiques et le paiement validé.</p>
      <CertificateIssuer enrollments={eligible as {enrollment_id:string;full_name:string;course_title:string}[]} />
      <div className="admin-course-list"><h2>Certificats émis ({certificates.length})</h2>
        {certificates.length ? certificates.map((item: any) => <article key={item.certificate_code}>
          <div><strong>{item.course_title}</strong><small>{item.recipient_name} · {item.certificate_code} · {item.verification_status === "valid" ? "Valide" : "Révoqué"}</small></div>
          <Link className="small-action" href={`/certificates/${item.certificate_code}`}>Vérifier</Link>
        </article>) : <p>Aucun certificat émis pour le moment.</p>}
      </div>
    </section>
  </main>;
}
