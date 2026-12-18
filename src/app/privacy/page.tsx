import Link from "next/link";
import { getDb } from "@/lib/db";

export const metadata = {
  title: "Politique de confidentialité | SYNORA Academy",
  description: "Informations sur les données personnelles traitées par la plateforme éducative SYNORA Academy.",
};

export const dynamic = "force-dynamic";

export default async function PrivacyPage() {
  const sql = getDb();
  const rows = await sql`SELECT setting_value FROM site_settings WHERE setting_key = 'public_site' LIMIT 1`;
  const settings = (rows[0]?.setting_value || {}) as { privacyBody?: string };
  return (
    <main className="subpage">
      <header className="topbar">
        <Link className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></Link>
        <Link className="nav-cta" href="/">Accueil ↗</Link>
      </header>
      <section className="subpage-content">
        <div className="eyebrow">DONNÉES PERSONNELLES · TRANSPARENCE</div>
        <h1>Politique de confidentialité</h1>
        <div className="notice">
          Version de travail — 18 décembre 2026. Cette politique décrit les traitements identifiables dans la version actuelle de SYNORA Academy. Elle doit être relue et validée au regard du droit haïtien avant la mise en service publique. SYNORA Academy est une plateforme éducative numérique développée dans le cadre du projet mère SYNORA Tech, dont les démarches de légalisation en Haïti sont en cours.
        </div>

        <h2>1. Qui est responsable du traitement ?</h2>
        <p>SYNORA Academy est la plateforme éducative concernée par cette politique. Elle est développée dans le cadre du projet mère SYNORA Tech, actuellement en cours de formalisation en Haïti et non encore légalement enregistré. Les coordonnées de contact sont <a href="mailto:synora509@gmail.com">synora509@gmail.com</a> et +509 4208 9932.</p>
        <p>L’identité juridique définitive du responsable du traitement, son adresse officielle et les coordonnées à utiliser pour les demandes formelles devront être confirmées lorsque les démarches de légalisation et la vérification juridique seront achevées.</p>

        <h2>2. Quelles données peuvent être traitées ?</h2>
        <ul>
          <li><strong>Compte :</strong> nom, adresse e-mail, identifiant technique fourni par le service d’authentification, langue préférée et informations nécessaires à la connexion et à la vérification de l’adresse e-mail.</li>
          <li><strong>Parcours d’apprentissage :</strong> inscriptions aux formations, progression des leçons, activités et statuts de complétion.</li>
          <li><strong>Évaluations :</strong> réponses soumises, notes, résultats, statut et dates des tentatives.</li>
          <li><strong>Demandes et certificats :</strong> adresse e-mail de réception confirmée à partir du compte connecté, formation concernée, état de la demande, nom du titulaire, code du certificat, date d’émission et statut de vérification. Ces informations servent à examiner la demande et à transmettre le certificat.</li>
          <li><strong>Candidatures de formateur :</strong> titre professionnel, domaines d’expertise, qualifications, expérience, motivation et informations relatives à l’examen de la candidature.</li>
          <li><strong>Paiements de certificats :</strong> lorsqu’un paiement est enregistré dans la plateforme, montant, méthode déclarée (MonCash ou NatCash), nom complet et numéro de téléphone déclarés par le payeur, référence éventuelle, copie du reçu téléversé, nom du fichier, statut et informations de vérification. Les reçus sont accessibles uniquement aux administrateurs autorisés pour le contrôle du paiement. La plateforme ne demande pas le code PIN ni le mot de passe du portefeuille.</li>
          <li><strong>Assistance et SYNORA AI :</strong> messages que vous choisissez d’envoyer à l’assistant intégré pour obtenir de l’aide sur la navigation et l’utilisation de la plateforme. Dans la version actuelle, l’assistant fonctionne en mode guide avec des réponses prédéfinies côté serveur ; les messages ne sont pas transmis à un fournisseur externe d’intelligence artificielle. N’y saisissez pas de données sensibles, de mots de passe, de codes ou d’informations de paiement.</li>
        </ul>
        <p>Ne transmettez pas de données sensibles ou de documents personnels qui ne sont pas nécessaires au service. Les formulaires actuels de candidature formateur ne permettent pas le téléversement de documents.</p>

        <h2>3. Pourquoi ces données sont-elles utilisées ?</h2>
        <ul>
          <li>Créer, sécuriser et administrer les comptes ;</li>
          <li>vérifier les adresses e-mail et gérer les connexions ;</li>
          <li>inscrire les apprenants aux formations et suivre leur progression ;</li>
          <li>organiser les évaluations, enregistrer les réponses et calculer les résultats ;</li>
          <li>vérifier les conditions d’éligibilité et émettre ou contrôler les certificats ;</li>
          <li>examiner les candidatures de formateurs et gérer les rôles autorisés ;</li>
          <li>contrôler les paiements de certificats lorsqu’ils sont proposés, y compris examiner les reçus de transfert soumis ;</li>
          <li>répondre aux demandes d’assistance, prévenir les abus et protéger la plateforme.</li>
        </ul>

        <h2>4. Accès aux données et prestataires techniques</h2>
        <p>L’accès aux informations est limité selon les fonctions nécessaires au service. Les administrateurs autorisés peuvent accéder aux données de gestion. Les formateurs peuvent accéder aux informations pédagogiques nécessaires à la gestion des formations et des évaluations qui leur sont attribuées.</p>
        <p>La plateforme utilise Neon Auth pour l’authentification et une base de données Neon pour certaines données de fonctionnement. Le site est hébergé sur Netlify. Ces prestataires techniques peuvent traiter des informations dans la mesure nécessaire à la fourniture, à la sécurisation et à l’hébergement du service, selon leurs propres conditions et engagements contractuels.</p>
        <p>Lorsque SYNORA AI est configuré avec un fournisseur de modèle externe, les messages envoyés à l’assistant peuvent être traités par ce fournisseur afin de générer une réponse. Le fournisseur et ses conditions de traitement devront être identifiés et vérifiés avant l’activation publique du service. Les clés d’accès sont conservées côté serveur et ne sont pas exposées au navigateur.</p>\n        <p>Les informations peuvent également être communiquées lorsqu’une obligation légale l’exige ou lorsqu’une communication est strictement nécessaire à la protection des droits, des utilisateurs ou de la sécurité du service. Aucune vente de données personnelles n’est prévue par cette politique.</p>

        <h2>5. Cookies et données techniques</h2>
        <p>Le mécanisme d’authentification peut utiliser des cookies ou des technologies similaires nécessaires au maintien d’une session et à la sécurité de la connexion. Les paramètres précis, durées de conservation et éventuels cookies supplémentaires doivent être confirmés dans la configuration de production. Cette version ne prétend pas établir qu’un outil publicitaire ou de mesure d’audience est activé.</p>

        <h2>6. Durée de conservation</h2>
        <p>Les données sont conservées pendant la durée nécessaire aux finalités pédagogiques, administratives, de sécurité et de vérification des certificats, puis supprimées ou rendues non identifiantes lorsqu’elles ne sont plus nécessaires, sous réserve des obligations légales et de la nécessité de traiter les réclamations ou litiges. Des durées précises par catégorie de données doivent encore être définies et validées avant la mise en service publique.</p>

        <h2>7. Sécurité</h2>
        <p>SYNORA Academy met en œuvre des contrôles d’accès et des mesures techniques destinés à protéger les comptes et les données. Aucun service en ligne ne peut toutefois garantir une sécurité absolue. Utilisez un mot de passe robuste, gardez vos identifiants confidentiels et signalez rapidement toute activité suspecte. L’équipe ne doit jamais vous demander votre mot de passe, votre code de validation ou votre code PIN NatCash.</p>

        <h2>8. Vos demandes et vos droits</h2>
        <p>Pour demander l’accès à vos informations, leur rectification, la suppression de votre compte ou pour poser une question sur leur utilisation, contactez <a href="mailto:synora509@gmail.com">synora509@gmail.com</a>. Indiquez l’adresse e-mail associée au compte et décrivez précisément votre demande. Une vérification raisonnable de votre identité peut être nécessaire avant toute action.</p>
        <p>La suppression peut être limitée lorsque certaines informations doivent être conservées pour assurer l’intégrité des résultats, la vérification des certificats, la sécurité ou le respect d’obligations applicables. Les modalités et délais de réponse doivent être confirmés dans la procédure interne de gestion des demandes.</p>

        <h2>9. Mineurs</h2>
        <p>La plateforme doit définir et afficher des règles adaptées si elle accepte des utilisateurs mineurs. Avant toute campagne ou fonctionnalité destinée spécifiquement aux mineurs, les modalités de consentement, d’information et de protection devront être vérifiées et mises en place.</p>

        <h2>10. Liens et contenus de tiers</h2>
        <p>La plateforme peut proposer des liens vers des sites ou ressources externes. Ces services sont soumis à leurs propres politiques de confidentialité ; SYNORA Academy ne contrôle pas leurs pratiques. Consultez leurs informations avant de leur communiquer des données.</p>

        <h2>11. Modifications de cette politique</h2>
        <p>Cette politique peut être actualisée lorsque les fonctionnalités, les prestataires ou les règles applicables évoluent. La date de la dernière mise à jour doit être indiquée sur cette page. Les changements importants devront être portés à la connaissance des utilisateurs par un moyen approprié.</p>

        <h2>12. Contact et documents associés</h2>
        <p>Pour toute question relative à la confidentialité : <a href="mailto:synora509@gmail.com">synora509@gmail.com</a> · +509 4208 9932.</p>
        <p>Consultez également les <Link href="/terms">Conditions générales d’utilisation</Link> et les <Link href="/legal">Mentions légales</Link>.</p>
        {settings.privacyBody?.trim() ? <section className="institutional-copy"><h2>Complément d’information</h2><div>{settings.privacyBody}</div></section> : null}
        <p className="sublead">Document de travail à valider juridiquement et à compléter avec les durées de conservation, la configuration exacte des cookies, les coordonnées du responsable et les modalités opérationnelles de traitement des demandes.</p>
      </section>
    </main>
  );
}
