import Image from "next/image";

const categories = [
  { number: "01", title: "Informatique & numérique", detail: "Bureautique, programmation, intelligence artificielle et outils digitaux." },
  { number: "02", title: "Données & recherche", detail: "KoboToolbox, collecte, analyse, statistiques, SIG et suivi-évaluation." },
  { number: "03", title: "Sciences humaines & sociales", detail: "Sociologie, science politique, philosophie, gouvernance et développement." },
  { number: "04", title: "Entrepreneuriat & management", detail: "Gestion de projet, création d'entreprise, leadership et finance." },
  { number: "05", title: "Langues & communication", detail: "Français, anglais, espagnol et créole haïtien." },
  { number: "06", title: "Développement professionnel", detail: "Méthodologie, rédaction scientifique, carrière et compétences professionnelles." },
];

const steps = [
  ["01", "Choisissez une formation", "Explorez les domaines et trouvez le parcours adapté à vos objectifs."],
  ["02", "Apprenez à votre rythme", "Suivez les leçons, consultez les ressources et avancez dans votre parcours."],
  ["03", "Validez vos acquis", "Passez les évaluations et obtenez au moins 80 % pour être éligible au certificat SYNORA."],
];

export default function Home() {
  return (
    <main>
      <header className="topbar"><a className="brand brand-with-logo" href="#" aria-label="SYNORA Academy"><Image src="/synora-tech-logo.webp" alt="SYNORA Tech" width={140} height={75} priority className="brand-logo" /><span className="brand-subtitle">ACADEMY</span></a><nav><a href="#formations">Formations</a><a href="#fonctionnement">Comment ça marche</a><a href="#certification">Certification</a></nav><a className="nav-cta" href="#formations">Explorer les cours <span>↗</span></a></header>
      <section className="hero"><div className="hero-glow" /><div className="hero-copy"><div className="eyebrow"><span /> UNE NOUVELLE FAÇON D’APPRENDRE</div><h1>Le savoir ouvre<br/>de <em>nouvelles voies.</em></h1><p className="hero-text">Développez vos compétences, approfondissez vos connaissances et construisez votre avenir avec SYNORA Academy.</p><div className="hero-actions"><a className="primary-btn" href="#formations">Découvrir les formations <span>→</span></a><a className="text-btn" href="#fonctionnement">Découvrir la plateforme</a></div><div className="hero-note"><span className="note-line" /> Une initiative éducative de SYNORA Tech · Haïti</div></div><div className="hero-visual"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="visual-card"><div className="visual-top"><span className="live-dot"/> VOTRE ESPACE D’APPRENTISSAGE</div><div className="visual-symbol">S<span>.</span></div><div className="visual-title">Apprendre.<br/><strong>Évoluer.</strong></div><div className="visual-bottom"><span>FORMATION EN LIGNE</span><span>01 — 06</span></div></div><div className="floating-tag tag-top">Savoir accessible</div><div className="floating-tag tag-bottom">Votre prochain chapitre commence ici.</div></div></section>
      <section className="trust-strip"><span>APPRENDRE</span><i>✳</i><span>PRATIQUER</span><i>✳</i><span>PROGRESSER</span><i>✳</i><span>CERTIFIER</span></section>
      <section className="section categories-section" id="formations"><div className="section-heading"><div><div className="eyebrow">NOTRE UNIVERS DE FORMATION</div><h2>Des compétences<br/>pour <em>aller plus loin.</em></h2></div><p>Un catalogue organisé autour des savoirs académiques, des compétences pratiques et du développement professionnel.</p></div><div className="category-grid">{categories.map((item)=><article className="category-card" key={item.number}><div className="card-number">{item.number}</div><div><h3>{item.title}</h3><p>{item.detail}</p></div><span className="card-arrow">↗</span></article>)}</div><p className="catalog-note">Le catalogue complet sera publié progressivement. Les formations partenaires seront affichées uniquement après autorisation.</p></section>
      <section className="process-section" id="fonctionnement"><div className="section"><div className="eyebrow light-eyebrow">VOTRE PARCOURS</div><div className="section-heading process-heading"><h2>Apprendre avec méthode.<br/><em>Progresser avec confiance.</em></h2><p>Un parcours simple, structuré et orienté vers l’acquisition de compétences.</p></div><div className="steps-grid">{steps.map(([n,t,d])=><article className="step-card" key={n}><span>{n}</span><h3>{t}</h3><p>{d}</p></article>)}</div></div></section>
      <section className="certificate-section" id="certification"><div className="certificate-panel"><div><div className="eyebrow">VALORISEZ VOS ACQUIS</div><h2>Votre travail mérite<br/>une <em>reconnaissance.</em></h2><p>Pour les formations éligibles, le certificat SYNORA est délivré après validation des exigences pédagogiques et paiement des frais applicables.</p></div><div className="certificate-rule"><div className="rule-item"><span>NOTE MINIMALE</span><strong>80<span>/100</span></strong></div><div className="rule-divider"/><div className="rule-item"><span>FRAIS PAR DÉFAUT</span><strong>250 <small>GDS</small></strong></div><p>Les critères et les frais peuvent varier selon les conditions propres à chaque formation et les accords avec les partenaires.</p></div></div></section>
      <footer><a className="brand footer-brand brand-with-logo" href="#" aria-label="SYNORA Academy"><Image src="/synora-tech-logo.webp" alt="SYNORA Tech" width={112} height={60} className="brand-logo" /><span className="brand-subtitle">ACADEMY</span></a><p>Le savoir en mouvement.</p><span className="footer-copy">© {new Date().getFullYear()} SYNORA Tech. Tous droits réservés.</span></footer>
    </main>
  );
}
