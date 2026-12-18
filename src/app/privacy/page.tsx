import Link from "next/link";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function PrivacyPage() {
  const sql = getDb();
  const rows = await sql`SELECT setting_value FROM site_settings LIMIT 1`;
  const site = { privacyBody: "", contactEmail: "", ...(rows[0]?.setting_value as Record<string, string> | undefined) };
  return <main className="subpage"><header className="topbar"><Link className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></Link><Link className="nav-cta" href="/">Accueil ↗</Link></header><section className="subpage-content"><div className="eyebrow">INFORMATIONS ET TRANSPARENCE</div><h1>Politique de confidentialité</h1>{site.privacyBody ? <div className="institutional-copy">{site.privacyBody}</div> : <div className="notice">La politique de confidentialité est en préparation. Elle doit être complétée et validée par l’équipe de SYNORA Academy avant la mise en service publique de cette page.</div>}{site.contactEmail && <p className="sublead">Pour toute question relative à la confidentialité : <a href={"mailto:" + site.contactEmail}>{site.contactEmail}</a>.</p>}</section></main>;
}
