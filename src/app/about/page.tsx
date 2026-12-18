import Link from "next/link";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const sql = getDb();
  const rows = await sql`SELECT setting_value FROM site_settings LIMIT 1`;
  const site = { aboutTitle: "Qui sommes-nous ?", aboutBody: "", contactEmail: "", phone: "", address: "", ...(rows[0]?.setting_value as Record<string, string> | undefined) };
  return <main className="subpage"><header className="topbar"><Link className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></Link><Link className="nav-cta" href="/">Accueil ↗</Link></header><section className="subpage-content"><div className="eyebrow">SYNORA ACADEMY</div><h1>{site.aboutTitle}</h1>{site.aboutBody ? <div className="institutional-copy">{site.aboutBody}</div> : <p className="sublead">Cette présentation sera publiée par l’équipe de SYNORA Academy.</p>}{(site.contactEmail || site.phone || site.address) && <section className="institutional-contact"><h2>Contactez-nous</h2>{site.contactEmail && <p>E-mail : <a href={"mailto:" + site.contactEmail}>{site.contactEmail}</a></p>}{site.phone && <p>Téléphone : {site.phone}</p>}{site.address && <p>Adresse : {site.address}</p>}</section>}</section></main>;
}
