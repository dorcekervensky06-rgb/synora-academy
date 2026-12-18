import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { AdminCertificatePayments } from "@/components/admin-certificate-payments";

export const dynamic = "force-dynamic";

export default async function AdminCertificatePaymentsPage() {
  await requireAdmin();
  return <main className="subpage">
    <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></Link><Link className="nav-cta" href="/admin">Administration ↗</Link></header>
    <section className="subpage-content">
      <div className="eyebrow">ADMINISTRATION · FINANCES</div>
      <h1>Vérification des <em>paiements.</em></h1>
      <p className="sublead">Examinez les références de transaction soumises par les apprenants. Ne confirmez un paiement qu’après vérification auprès du service de paiement concerné.</p>
      <AdminCertificatePayments />
    </section>
  </main>;
}
