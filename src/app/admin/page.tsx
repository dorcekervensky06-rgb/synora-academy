import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { SignOutButton } from "@/components/sign-out-button";

const areas = [
  ["Catalogue", "Créer et organiser les cours, catégories et parcours."],
  ["Contenus", "Gérer les modules, leçons, vidéos et documents."],
  ["Apprenants", "Gérer les comptes, inscriptions et progression."],
  ["Évaluations", "Configurer les examens et les notes minimales."],
  ["Certificats", "Vérifier l’éligibilité et gérer les certificats."],
  ["Partenaires", "Suivre les accords, licences et droits de diffusion."],
];

export default async function AdminPage() {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) redirect("/auth/sign-in");
  const sql = getDb();
  const roles = await sql`
    SELECT r.code
    FROM profiles p
    JOIN profile_roles pr ON pr.profile_id = p.id
    JOIN roles r ON r.id = pr.role_id
    WHERE p.auth_user_id = ${user.id}
      AND p.status = 'active'
      AND r.code IN ('admin', 'super_admin')
    LIMIT 1
  `;
  if (!roles.length) redirect("/student");
  return <main className="subpage"><header className="topbar"><a className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></a><div className="header-actions"><a className="nav-cta" href="/">Site public ↗</a><SignOutButton /></div></header><section className="subpage-content"><div className="eyebrow">ADMINISTRATION SÉCURISÉE</div><h1>Piloter SYNORA <em>Academy.</em></h1><p className="sublead">Bienvenue dans l’espace de gestion. Les opérations pédagogiques seront activées progressivement.</p><div className="admin-grid">{areas.map(([title,desc],i)=><article key={title}><span>0{i+1}</span><h2>{title}</h2><p>{desc}</p><b>Module en préparation</b></article>)}</div><div className="notice">Votre rôle administrateur a été vérifié côté serveur.</div></section></main>;
}
