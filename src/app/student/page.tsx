import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { syncStudentProfile } from "@/lib/profile";
import { SignOutButton } from "@/components/sign-out-button";

export default async function StudentPage() {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) redirect("/auth/sign-in");
  await syncStudentProfile({ id: user.id, email: user.email, name: user.name });
  return <main className="subpage"><header className="topbar"><Link className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></Link><div className="header-actions"><a className="nav-cta" href="/courses">Catalogue ↗</a><SignOutButton /></div></header><section className="subpage-content"><div className="eyebrow">ESPACE APPRENANT</div><h1>Bienvenue, <em>{user.name || "apprenant"}.</em></h1><p className="sublead">Votre compte est connecté. Votre tableau de bord réunira vos formations, votre progression, vos évaluations et vos certificats.</p><div className="dashboard-grid"><article><span>FORMATIONS</span><strong>—</strong><p>Vos cours actifs apparaîtront ici.</p></article><article><span>PROGRESSION</span><strong>—%</strong><p>Suivi de vos leçons et activités.</p></article><article><span>CERTIFICATS</span><strong>—</strong><p>Vos certificats vérifiables.</p></article></div><div className="notice">Connecté avec {user.email}. Les fonctionnalités pédagogiques sont encore en cours de développement.</div></section></main>;
}
