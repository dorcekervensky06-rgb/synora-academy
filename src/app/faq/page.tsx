import Link from "next/link";

export const metadata = {
  title: "FAQ | SYNORA Academy",
  description: "Réponses aux questions fréquentes sur SYNORA Academy, les formations, les évaluations et les certificats.",
};

const questions = [
  { category: "Compte et inscription", items: [
    ["Comment créer un compte sur SYNORA Academy ?", "Accédez à la plateforme, choisissez l’option d’inscription et renseignez les informations demandées. Utilisez une adresse e-mail à laquelle vous avez accès afin de recevoir les communications liées à votre compte."],
    ["Puis-je modifier le nom associé à mon compte ?", "Le nom renseigné lors de l’inscription est destiné à rester fixe, notamment pour assurer la cohérence des dossiers et des certificats. En cas d’erreur réelle, contactez l’assistance pour demander une vérification."],
    ["Que faire si j’oublie mon mot de passe ?", "Utilisez la procédure de récupération du mot de passe proposée sur la page de connexion. Ne communiquez jamais votre mot de passe, votre code de validation ou votre code PIN à une autre personne."]
  ]},
  { category: "Formations et apprentissage", items: [
    ["Comment trouver une formation ?", "Consultez la rubrique Formations et explorez les domaines disponibles. Le catalogue est appelé à évoluer progressivement ; seules les formations effectivement publiées et accessibles sur la plateforme sont ouvertes aux apprenants."],
    ["Puis-je apprendre à mon rythme ?", "Les modalités et la durée d’accès dépendent de chaque formation. Consultez les informations affichées sur la page du cours avant de commencer."],
    ["Les formations sont-elles toutes gratuites ?", "Les conditions peuvent varier selon les formations et les partenariats. Les éventuels frais doivent être clairement indiqués avant toute inscription ou participation."]
  ]},
  { category: "Évaluations et examens", items: [
    ["Qui organise les évaluations ?", "Les évaluations sont organisées par le formateur responsable de la formation, selon les modalités qu’il définit et communique aux apprenants."],
    ["Puis-je copier-coller mes réponses ?", "Les évaluations peuvent comporter des restrictions destinées à préserver l’intégrité académique, notamment la désactivation du copier-coller. Respectez les consignes présentées avant le début de chaque évaluation."],
    ["Que se passe-t-il si je quitte une évaluation ?", "Quitter la page ou fermer le navigateur peut clôturer la tentative en cours selon les paramètres de l’évaluation. Si le résultat est insuffisant, une nouvelle tentative peut être disponible. Une évaluation déjà réussie reste validée et ne peut pas être repassée. Lisez les consignes avant de commencer et contactez le support en cas de blocage technique."],
    ["Puis-je repasser une évaluation échouée ?", "Oui. Une évaluation non réussie peut être repassée selon les règles configurées pour le cours, jusqu’à atteindre le seuil de réussite requis. Une évaluation déjà réussie reste validée et ne peut pas être repassée. Consultez votre historique de tentatives dans l’espace apprenant."]
  ]},
  { category: "Certificats et paiements", items: [
    ["Quelles sont les conditions pour obtenir un certificat ?", "L’obtention dépend des exigences de la formation. Pour les formations concernées, le seuil de réussite affiché sur la plateforme est de 80 %, sous réserve des autres conditions pédagogiques applicables."],
    ["Combien coûte un certificat ?", "Les frais de référence affichés sont de 250 GDS par certificat. Des conditions particulières peuvent s’appliquer selon la formation ou un partenariat ; vérifiez les informations indiquées avant le paiement."],
    ["Comment payer un certificat avec MonCash ou NatCash ?", "Dans votre espace apprenant, choisissez MonCash ou NatCash et utilisez uniquement le numéro de réception affiché par SYNORA Academy. Renseignez le nom complet et le numéro de téléphone du payeur, puis téléversez la photo ou le fichier PDF du reçu. La demande reste en attente jusqu’à la vérification réelle du transfert par l’administration. Ne transmettez jamais votre code PIN ni votre mot de passe."],
    ["Puis-je obtenir plusieurs certificats ?", "Oui. Chaque certificat correspond à une formation distincte. Vous pouvez obtenir un certificat pour chaque cours dont vous remplissez individuellement les exigences pédagogiques et administratives."],
    ["Comment demander mon certificat et quand vais-je le recevoir ?", "Après la validation du paiement, ouvrez votre espace apprenant et soumettez une demande en confirmant l’adresse e-mail associée à votre compte. L’administration vérifie votre progression, vos évaluations, votre identité de compte et le paiement. À compter de la réception d’un dossier complet et vérifiable, le certificat est transmis dans un délai maximal de 24 heures. Ne communiquez jamais votre mot de passe."]
  ]},
  { category: "Assistance et confidentialité", items: [
    ["À quoi sert SYNORA AI ?", "SYNORA AI est l’assistant de la plateforme. Il aide à trouver les fonctionnalités, comprendre les démarches et résoudre les difficultés d’utilisation. Il ne réalise pas les devoirs, exercices, mémoires ou examens à la place des apprenants. Ne lui envoyez pas de mot de passe, de code PIN ou de données sensibles."],
    ["Comment contacter SYNORA Academy ?", "Écrivez à synora509@gmail.com ou appelez le +509 4208 9932 pour toute question relative à votre compte ou à votre parcours."],
    ["Comment mes informations sont-elles traitées ?", "Les informations nécessaires au fonctionnement du compte, au suivi pédagogique, aux évaluations et aux certificats sont traitées conformément à la Politique de confidentialité publiée sur la plateforme. Consultez cette page pour connaître les détails et vos droits."],
    ["SYNORA Academy est-elle une institution légalement enregistrée ?", "SYNORA Academy est une plateforme éducative numérique développée dans le cadre de SYNORA Tech, son projet mère. Les démarches de légalisation de SYNORA Tech en Haïti sont en cours et le projet n’est pas encore enregistré légalement."]
  ]}
];

export default function FAQPage() {
  return <main className="subpage">
    <header className="topbar">
      <Link className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></Link>
      <Link className="nav-cta" href="/">Accueil ↗</Link>
    </header>
    <section className="subpage-content faq-content">
      <div className="eyebrow">CENTRE D’AIDE · SYNORA ACADEMY</div>
      <h1>Questions fréquentes</h1>
      <p className="sublead">Retrouvez les réponses aux questions les plus courantes sur votre compte, les formations, les évaluations et les certificats.</p>
      <div className="faq-groups">
        {questions.map((group) => <section className="faq-group" key={group.category}>
          <h2>{group.category}</h2>
          <div className="faq-list">
            {group.items.map(([question, answer]) => <details className="faq-item" key={question}>
              <summary>{question}<span aria-hidden="true">+</span></summary>
              <p>{answer}</p>
            </details>)}
          </div>
        </section>)}
      </div>
      <section className="institutional-contact">
        <h2>Vous n’avez pas trouvé votre réponse ?</h2>
        <p>Contactez l’équipe SYNORA Academy : <a href="mailto:synora509@gmail.com">synora509@gmail.com</a> · +509 4208 9932</p>
      </section>
    </section>
  </main>;
}
