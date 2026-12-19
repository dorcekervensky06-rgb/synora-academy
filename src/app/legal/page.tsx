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
        <div className="notice">Document de travail — version du 18 décembre 2026. Ces informations doivent être vérifiées et complétées avant l’ouverture publique. SYNORA Tech poursuit ses démarches de légalisation en Haïti et n’est pas encore légalement enregistrée.</div>

        <h2>1. Identification de la plateforme</h2>
        <p><strong>Nom de la plateforme :</strong> SYNORA Academy.</p>
        <p><strong>Projet porteur :</strong> SYNORA Tech, initiative en cours de formalisation en Haïti.</p>
        <p><strong>Statut :</strong> SYNORA Academy est une plateforme éducative numérique développée dans le cadre du projet SYNORA Tech. À la date de cette version, SYNORA Tech n’est pas encore une entité légalement enregistrée. Cette page ne doit donc pas être interprétée comme la déclaration d’une société déjà constituée.</p>
        <p><strong>Pays concerné :</strong> Haïti.</p>
        <p><strong>Adresse :</strong> la plateforme fonctionne actuellement en ligne. Aucune adresse de siège ou de bureau physique n’est publiée ici. Les coordonnées requises devront être ajoutées après vérification des obligations applicables et, le cas échéant, finalisation des démarches de formalisation.</p>

        <h2>2. Responsable de publication et contact</h2>
        <p><strong>Responsable de publication :</strong> la personne qui devra être légalement désignée comme responsable de publication n’est pas encore indiquée sur cette version. Cette information reste à confirmer avant la publication définitive. Aucun nom personnel n’est publié dans ce document de travail.</p>
        <p><strong>Courriel de contact :</strong> <a href="mailto:synora509@gmail.com">synora509@gmail.com</a></p>
        <p><strong>Téléphone de contact :</strong> <a href="tel:+50942089932">+509 4208 9932</a></p>
        <p>Ces coordonnées sont les moyens de contact communiqués pour la plateforme ; elles ne constituent pas une adresse de siège social.</p>

        <h2>3. Hébergement et services techniques</h2>
        <p>Le déploiement du site est assuré au moyen du service Netlify. Les coordonnées juridiques exactes de l’entité contractante de l’hébergeur et les références du contrat doivent être confirmées à partir des documents du compte avant la version définitive.</p>
        <p>Site de Netlify : <a href="https://www.netlify.com/" target="_blank" rel="noopener noreferrer">www.netlify.com</a>.</p>
        <p>La plateforme utilise également des services techniques tiers pour certaines fonctions, notamment la base de données et l’authentification. Les informations détaillées sur les prestataires et les traitements de données sont présentées dans la <Link href="/privacy">politique de confidentialité</Link>.</p>

        <h2>4. Propriété intellectuelle et ressources de tiers</h2>
        <p>Les contenus originaux créés pour SYNORA Academy, notamment les textes, éléments graphiques, interfaces et supports pédagogiques, demeurent soumis aux droits de leurs titulaires. Toute reproduction ou réutilisation non autorisée est interdite, sous réserve des exceptions prévues par les règles applicables.</p>
        <p>Les marques, œuvres, documents, images et ressources appartenant à des tiers ou à des partenaires restent la propriété de leurs titulaires et sont soumis à leurs licences et conditions respectives. Leur référencement ou leur mise à disposition sur la plateforme ne signifie pas que SYNORA Academy en revendique la propriété. Lorsqu’une ressource est fournie par un service externe, l’utilisateur doit également respecter les conditions de ce service.</p>

        <h2>5. Utilisation de la plateforme</h2>
        <p>Les utilisateurs doivent fournir des informations exactes, protéger leurs identifiants et utiliser les services conformément à leur vocation éducative, aux <Link href="/terms">conditions générales d’utilisation</Link> et aux règles applicables.</p>
        <p>Les mesures pouvant être prises en cas de fraude, d’atteinte à la sécurité, de violation des droits de tiers ou de non-respect des règles sont précisées dans les conditions générales d’utilisation. Les modalités de recours et de traitement des réclamations doivent être finalisées avant l’ouverture publique.</p>
        <p>Les informations pédagogiques sont fournies à des fins de formation. La disponibilité, l’exactitude et les conditions d’utilisation des ressources externes peuvent dépendre de leurs auteurs ou fournisseurs.</p>

        <h2>6. Certificats et paiements</h2>
        <p>La délivrance d’un certificat dépend des critères pédagogiques et administratifs annoncés pour la formation concernée ainsi que, lorsqu’il y a lieu, de la vérification du paiement applicable. Les modalités et frais éventuels doivent être communiqués clairement avant toute demande de paiement.</p>
        <p>La présence d’une référence de paiement ou d’une fonctionnalité de vérification ne signifie pas qu’un paiement est automatiquement traité par la plateforme. Les modalités effectivement disponibles sont celles indiquées dans l’espace concerné et doivent être confirmées par SYNORA Academy.</p>

        <h2>7. Demandes et réclamations</h2>
        <p>Pour toute question ou réclamation concernant la plateforme, contactez-nous à <a href="mailto:synora509@gmail.com">synora509@gmail.com</a> ou au <a href="tel:+50942089932">+509 4208 9932</a>. Précisez l’objet de votre demande et les références strictement nécessaires. Ne transmettez jamais votre mot de passe, votre code PIN ni un code de validation.</p>

        <h2>8. Éléments à confirmer avant publication définitive</h2>
        <ul>
          <li>Identité et statut juridique de l’entité qui assumera officiellement l’édition de la plateforme, après formalisation.</li>
          <li>Adresse ou siège à publier, si les règles applicables l’exigent.</li>
          <li>Identité et qualité du responsable de publication légalement désigné.</li>
          <li>Coordonnées juridiques et contractuelles exactes de l’hébergeur et des prestataires techniques pertinents.</li>
          <li>Procédure formelle de réclamation et informations définitives sur les services et paiements.</li>
        </ul>
        <p className="sublead">Ce document est une version préparatoire. Il ne constitue pas un avis juridique et doit être vérifié par un professionnel compétent au regard du droit haïtien avant toute mise en ligne publique.</p>
      </section>
    </main>
  );
}
