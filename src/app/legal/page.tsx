import Link from "next/link";

export const metadata = {
  title: "Mentions légales | SYNORA Academy",
  description: "Informations institutionnelles et légales relatives à SYNORA Academy.",
};

export default function LegalNoticePage() {
  return (
    <main className="subpage">
      <header className="topbar">
        <Link className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></Link>
        <Link className="nav-cta" href="/">Accueil ↗</Link>
      </header>
      <section className="subpage-content">
        <div className="eyebrow">INFORMATIONS INSTITUTIONNELLES</div>
        <h1>Mentions légales</h1>
        <div className="notice">Version préliminaire — ces mentions doivent être vérifiées et complétées avant la mise en service publique. SYNORA Tech est actuellement en cours de légalisation en Haïti et n’est pas encore légalement enregistrée.</div>

        <h2>1. Éditeur de la plateforme</h2>
        <p><strong>Nom commercial :</strong> SYNORA Academy</p>
        <p><strong>Projet / entité porteuse :</strong> SYNORA Tech, en cours de formalisation en Haïti.</p>
        <p><strong>Statut juridique :</strong> les procédures de légalisation sont en cours. À la date de mise à jour de cette page, l’entité n’est pas encore légalement enregistrée.</p>
        <p><strong>Pays d’établissement :</strong> Haïti.</p>
        <p><strong>Adresse :</strong> plateforme exploitée en ligne. Une adresse physique ou une adresse de siège devra être ajoutée si elle est requise par les règles applicables.</p>

        <h2>2. Publication et contact</h2>
        <p><strong>Responsable de publication :</strong> équipe de publication de SYNORA Academy. L’identité et la fonction du responsable légalement désigné restent à confirmer selon les exigences applicables.</p>
        <p><strong>Courriel :</strong> <a href="mailto:synora509@gmail.com">synora509@gmail.com</a></p>
        <p><strong>Téléphone :</strong> <a href="tel:+50942089932">+509 4208 9932</a></p>

        <h2>3. Hébergement</h2>
        <p>La plateforme est hébergée par Netlify. Les coordonnées juridiques complètes de l’hébergeur et les références contractuelles devront être vérifiées à partir des documents officiels applicables au compte d’hébergement.</p>
        <p>Site de l’hébergeur : <a href="https://www.netlify.com/" target="_blank" rel="noopener noreferrer">www.netlify.com</a>.</p>

        <h2>4. Propriété intellectuelle</h2>
        <p>Les éléments originaux créés pour SYNORA Academy — notamment les textes, éléments graphiques, interfaces et supports pédagogiques — sont protégés par les règles applicables de propriété intellectuelle. Leur reproduction ou réutilisation sans autorisation est interdite, sous réserve des exceptions prévues par la loi.</p>
        <p>Les marques, œuvres, documents, images et ressources appartenant à des tiers ou à des partenaires restent soumis aux droits et conditions de leurs titulaires respectifs. Leur présence sur la plateforme ne signifie pas que SYNORA Academy en revendique la propriété.</p>

        <h2>5. Utilisation et responsabilité</h2>
        <p>Les utilisateurs s’engagent à fournir des informations exactes, à préserver la confidentialité de leurs identifiants et à utiliser la plateforme conformément à sa vocation éducative et aux règles applicables.</p>
        <p>SYNORA Academy peut prendre des mesures proportionnées en cas d’utilisation frauduleuse, d’atteinte à la sécurité, de violation des droits de tiers ou de non-respect des règles de la plateforme. Les modalités détaillées de suspension, de suppression de compte et de recours doivent être précisées dans les conditions générales d’utilisation.</p>
        <p>Les informations et ressources pédagogiques sont fournies à des fins éducatives. Les utilisateurs doivent vérifier les conditions particulières attachées aux contenus de tiers et aux formations partenaires.</p>

        <h2>6. Certificats</h2>
        <p>Un certificat SYNORA Academy ne peut être délivré que lorsque les critères pédagogiques, administratifs et financiers annoncés pour la formation concernée sont satisfaits. Les certificats émis peuvent faire l’objet d’une vérification au moyen du dispositif officiel de vérification de la plateforme. Les modalités détaillées doivent être consultées dans les règles de certification applicables.</p>

        <h2>7. Réclamations et demandes</h2>
        <p>Pour toute question, demande ou réclamation concernant la plateforme, veuillez écrire à <a href="mailto:synora509@gmail.com">synora509@gmail.com</a> ou appeler le <a href="tel:+50942089932">+509 4208 9932</a>. Il est recommandé de préciser l’objet de la demande et, si nécessaire, les références du compte ou du certificat concerné. Ne transmettez jamais votre mot de passe, code PIN ou code de validation.</p>

        <h2>8. Informations restant à compléter</h2>
        <ul>
          <li>Adresse physique ou siège, si requis.</li>
          <li>Numéro et preuve d’enregistrement, après finalisation de la légalisation.</li>
          <li>Identité et qualité du responsable de publication, selon les exigences légales applicables.</li>
          <li>Coordonnées juridiques et contractuelles exactes de l’hébergeur.</li>
          <li>Conditions générales d’utilisation détaillées et procédure formelle de réclamation.</li>
        </ul>
        <p className="sublead">Cette page constitue un projet de mentions légales et ne remplace pas une vérification par un professionnel compétent en droit haïtien.</p>
      </section>
    </main>
  );
}
