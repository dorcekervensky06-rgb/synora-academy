import { requireAdmin } from "@/lib/admin";
import { getDb } from "@/lib/db";
import { AdminCourseManager } from "@/components/admin-course-manager";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await requireAdmin();
  const sql = getDb();
  const [categories, courses] = await Promise.all([
    sql`SELECT id, name FROM categories WHERE is_active = TRUE ORDER BY sort_order, name`,
    sql`SELECT id, title, slug, publication_status, passing_score, certificate_fee_gds FROM courses ORDER BY created_at DESC LIMIT 100`,
  ]);
  return <main className="subpage">
    <header className="topbar"><a className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></a><div className="header-actions"><a className="nav-cta" href="/">Site public ↗</a></div></header>
    <section className="subpage-content">
      <div className="eyebrow">ADMINISTRATION SÉCURISÉE</div>
      <h1>Piloter SYNORA <em>Academy.</em></h1>
      <p className="sublead">Connecté en tant que {user.email}. Gérez les premières formations du catalogue.</p>
      <div className="admin-grid">
        <article><span>01</span><h2>Catalogue</h2><p>Créer et organiser les cours, catégories et parcours.</p></article>
        <article><span>02</span><h2>Contenus</h2><p>Les modules et leçons seront ajoutés ensuite.</p></article>
        <article><span>03</span><h2>Apprenants</h2><p>Les profils étudiants sont synchronisés après connexion.</p></article>
      </div>
      <AdminCourseManager categories={categories as {id:string;name:string}[]} initialCourses={courses as {id:string;title:string;slug:string;publication_status:string;passing_score:number;certificate_fee_gds:number}[]} />
      <div className="notice">Accès réservé aux rôles admin et super_admin. Les nouveaux cours sont enregistrés en brouillon et ne sont pas visibles publiquement.</div>
    </section>
  </main>;
}
