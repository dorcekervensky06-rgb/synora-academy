import Link from "next/link";

export const metadata = {
  title: "Conditions d’utilisation | SYNORA Academy",
  description: "Règles d’utilisation de la plateforme éducative SYNORA Academy.",
};

export default function TermsPage() {
  return (
    <main className="subpage">
      <header className="topbar">
        <Link className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></Link>
        <Link className="nav-cta" href="/">Accueil ↗</Link>
      </header>
      <section className="subpage-content">
        <div className="eyebrow">RÈGLES DE LA PLATEFORME</div>
        <h1>Conditions générales d’utilisation</h1>
        <div className="notice">Projet préliminaire destiné à être relu et validé avant toute publication. SYNORA Academy est la plateforme éducative. Elle est développée dans le cadre du projet mère SYNORA Tech, dont les démarches de légalisation en Haïti sont en cours.</div>

        <h2>1. Objet et acceptation</h2>
        <p>Les présentes conditions définissent les règles d’accès et d’utilisation de SYNORA Academy, une plateforme de formation en ligne. En créant un compte ou en utilisant les fonctionnalités de la plateforme, l’utilisateur reconnaît avoir pris connaissance de ces règles. Si l’utilisateur ne les accepte pas, il doit cesser d’utiliser la plateforme.</p>

        <h2>2. Accès et compte utilisateur</h2>
        <p>L’utilisateur doit fournir des informations exactes et maintenir à jour les informations qui peuvent être modifiées dans son profil. Les identifiants sont personnels et ne doivent pas être partagés. L’utilisateur est responsable des activités réalisées depuis son compte et doit signaler sans délai tout accès non autorisé.</p>
        <p>Le nom associé au compte lors de l’inscription est destiné à rester fixe afin de préserver l’intégrité des dossiers de formation et des certificats. En cas d’erreur manifeste ou de nécessité de correction, l’utilisateur doit contacter l’assistance et fournir les éléments raisonnablement nécessaires à la vérification.</p>
        <p>Les utilisateurs doivent respecter les consignes affichées sur la plateforme et ne pas tenter de contourner les contrôles d’accès, de sécurité ou les conditions d’éligibilité.</p>

        <h2>3. Formations et ressources</h2>
        <p>Les formations, leçons et ressources disponibles peuvent évoluer. Leur disponibilité, leur contenu, leurs prérequis et leurs modalités particulières sont indiqués sur la page de chaque formation lorsqu’ils sont applicables.</p>
        <p>Les ressources appartenant à des partenaires ou à des tiers restent soumises à leurs licences et conditions propres. Il est interdit de reproduire, distribuer, vendre ou publier un contenu sans disposer des droits ou autorisations nécessaires.</p>

        <h2>4. Règles de conduite et intégrité académique</h2>
        <p>L’utilisateur s’engage à réaliser personnellement les activités et évaluations qui lui sont attribuées. Sont notamment interdits : la fraude, l’usurpation d’identité, la communication non autorisée des réponses, la perturbation d’une évaluation et toute tentative de contourner les mécanismes de contrôle.</p>
        <p>Lorsqu’une évaluation est organisée par un formateur, les consignes communiquées par celui-ci s’appliquent en complément des présentes conditions. Le copier-coller de réponses peut être interdit selon les paramètres de l’évaluation.</p>
        <p>Pour les évaluations configurées avec une règle de tentative unique, quitter la page ou interrompre l’épreuve peut entraîner la clôture de la tentative. Les modalités exactes doivent être affichées avant le début de l’évaluation. En cas de problème technique indépendant de l’utilisateur, celui-ci doit contacter l’assistance dès que possible.</p>

        <h2>5. Formateurs</h2>
        <p>Les formateurs doivent fournir des informations exactes sur leur profil, proposer des contenus pédagogiques dont ils détiennent les droits ou les autorisations nécessaires, et organiser les évaluations conformément aux règles de la plateforme. Ils doivent respecter la confidentialité des informations relatives aux apprenants et ne pas utiliser leurs données à des fins étrangères à la formation.</p>
        <p>La mise en ligne d’une formation ou d’un contenu peut être soumise à une vérification et à une validation par l’administration de SYNORA Academy.</p>

        <h2>6. Évaluations et résultats</h2>
        <p>Les critères de réussite, le nombre de tentatives, la durée et les autres paramètres d’une évaluation sont ceux affichés avant son démarrage. Les résultats sont établis à partir des réponses enregistrées par la plateforme et des règles pédagogiques applicables. Toute contestation doit être adressée à l’assistance en précisant la formation et l’évaluation concernées.</p>

        <h2>7. Certificats et frais</h2>
        <p>Un certificat n’est délivré que si l’apprenant satisfait aux exigences pédagogiques et administratives de la formation concernée. Les critères d’éligibilité et les éventuels frais sont indiqués avant la demande de certificat. Le montant de référence actuellement affiché pour les certificats éligibles est de 250 GDS, sous réserve des conditions particulières annoncées pour la formation concernée. Lorsque le paiement par transfert est proposé, l’apprenant sélectionne MonCash ou NatCash, renseigne le nom et le numéro du payeur et téléverse le reçu correspondant. La demande reste en attente jusqu’à la vérification effective de la transaction par l’administration. Un reçu ou une capture d’écran ne constitue pas, à lui seul, une preuve de crédit des fonds.</p>
        <p>Chaque certificat est individuel et rattaché à une inscription précise : un apprenant peut obtenir plusieurs certificats en réussissant plusieurs formations distinctes, mais un certificat ne vaut que pour la formation indiquée. Après validation du paiement, l’apprenant soumet une demande avec l’adresse e-mail de son compte. L’administration contrôle le dossier académique, l’identité du compte et le paiement avant toute émission. À compter de la réception d’un dossier complet et vérifiable, SYNORA Academy prévoit de transmettre le certificat à l’adresse confirmée dans un délai maximal de 24 heures. Toute anomalie ou demande de vérification complémentaire peut suspendre ce délai.</p>
        <p>Chaque certificat émis peut être vérifié au moyen de son code ou du dispositif officiel de vérification de SYNORA Academy. Un certificat ne doit pas être modifié, falsifié, transféré à une autre personne ou présenté de manière trompeuse.</p>

        <h2>8. Utilisations interdites</h2>
        <ul>
          <li>Utiliser la plateforme à des fins illégales, frauduleuses ou portant atteinte aux droits d’autrui.</li>
          <li>Créer un compte sous une fausse identité ou usurper l’identité d’une autre personne.</li>
          <li>Tenter d’accéder sans autorisation aux comptes, données, systèmes ou espaces d’administration.</li>
          <li>Introduire un code malveillant, perturber le service ou contourner les dispositifs de sécurité.</li>
          <li>Copier, extraire, revendre ou diffuser des contenus sans autorisation.</li>
          <li>Harceler, menacer ou discriminer d’autres utilisateurs.</li>
        </ul>

        <h2>9. Suspension et fermeture des comptes</h2>
        <p>SYNORA Academy peut restreindre temporairement ou suspendre un compte lorsqu’il existe des motifs raisonnables liés à la sécurité, à la fraude, à une violation des présentes conditions ou à une obligation légale. Dans la mesure du possible, l’utilisateur est informé du motif et des démarches permettant de demander un réexamen. La fermeture d’un compte peut également être demandée par son titulaire, sous réserve des obligations légales et de conservation applicables.</p>

        <h2>10. Disponibilité et évolution du service</h2>
        <p>SYNORA Academy s’efforce de maintenir la plateforme accessible, mais ne garantit pas une disponibilité continue ni l’absence d’interruptions. Des opérations de maintenance, des incidents techniques ou des circonstances indépendantes de la plateforme peuvent limiter temporairement l’accès. Les fonctionnalités et contenus peuvent être modifiés pour améliorer le service ou assurer sa sécurité.</p>

        <h2>11. Responsabilité</h2>
        <p>Les utilisateurs sont responsables de l’usage qu’ils font de leur compte et des contenus qu’ils soumettent. SYNORA Academy ne revendique aucun droit sur les contenus de tiers au-delà des autorisations obtenues. Les informations pédagogiques ne remplacent pas, lorsqu’ils sont nécessaires, les conseils d’un professionnel qualifié.</p>
        <p>Aucune disposition des présentes conditions n’a pour objet d’exclure une responsabilité qui ne pourrait légalement être exclue en vertu du droit applicable.</p>

        <h2>12. Données personnelles</h2>
        <p>Le traitement des informations personnelles est décrit dans la <Link href="/privacy">Politique de confidentialité</Link>, qui doit être lue avec les présentes conditions.</p>

        <h2>13. Réclamations et contact</h2>
        <p>Pour toute question, contestation ou réclamation, contactez SYNORA Academy à l’adresse <a href="mailto:synora509@gmail.com">synora509@gmail.com</a> ou au <a href="tel:+50942089932">+509 4208 9932</a>. Indiquez l’objet de la demande et les références utiles, sans jamais communiquer votre mot de passe, code PIN ou code de validation.</p>

        <h2>14. Mise à jour des conditions</h2>
        <p>Les présentes conditions peuvent être mises à jour pour tenir compte de l’évolution de la plateforme ou des règles applicables. La version en vigueur et sa date de mise à jour doivent être indiquées sur cette page. Lorsque les changements sont importants, les utilisateurs doivent en être informés par un moyen approprié.</p>

        <h2>15. Droit applicable</h2>
        <p>Les règles de droit applicables et les modalités de règlement des différends devront être confirmées après examen juridique en Haïti. Les présentes conditions ne prétendent pas remplacer cet examen.</p>

        <p className="sublead">Document de travail : ces conditions doivent être vérifiées et complétées avant leur entrée en vigueur. Dernière révision : 18 décembre 2026.</p>
      </section>
    </main>
  );
}
