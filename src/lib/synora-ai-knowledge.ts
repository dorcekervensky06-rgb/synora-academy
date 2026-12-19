export type SynoraGuideLanguage = "ht" | "fr";

type KnowledgeIntent = {
  id: string;
  category: string;
  triggers: string[];
  actions: string[];
  targets: string[];
  priority?: number;
  answerHt: string;
  answerFr: string;
};

const QUESTION_OPENERS = [
  "Kijan pou m", "Kijan mwen kapab", "Kote m ka", "Ki kote mwen kapab",
  "Mwen ta renmen konnen kijan pou m", "Èske ou ka ede m",
  "Tanpri montre m kijan pou m", "Mwen bezwen èd pou",
  "Mwen pa fin konprann kijan pou m", "Ki etap pou m swiv pou",
  "Comment puis-je", "Comment faire pour", "Où puis-je", "Où trouver",
  "Pouvez-vous m'expliquer comment", "J'aimerais savoir comment",
  "J'ai besoin d'aide pour", "Je ne comprends pas comment",
] as const;

const QUESTION_ENDINGS = [
  "sou SYNORA Academy ?", "nan aplikasyon an ?", "nan kont mwen ?",
  "pou fòmasyon mwen an ?", "sou platfòm nan, tanpri ?",
  "sur SYNORA Academy ?", "dans l'application ?", "dans mon espace apprenant ?",
] as const;

const DEFAULT_ACTIONS = ["jwenn", "konnen kijan pou itilize", "konprann", "konsilte", "jere", "verifye"] as const;

const INTENTS: KnowledgeIntent[] = [
  {
    id: "welcome", category: "Fonctionnement général",
    triggers: ["bonjou", "bonswa", "bonjour", "bonsoir", "hello", "salut", "sak pase", "kiyes ou ye", "qui es tu", "synora ai", "asistan an", "assistant"],
    actions: [...DEFAULT_ACTIONS],
    targets: ["asistan SYNORA AI", "sa SYNORA AI kapab fè", "wòl asistan an", "fonksyon asistan an", "èd ki disponib sou platfòm nan", "fonksyònman SYNORA Academy", "sèvis platfòm nan", "gid aplikasyon an", "asistans sou aplikasyon an", "limit asistan an"],
    answerHt: "Bonjou ! Mwen se SYNORA AI, gid dijital SYNORA Academy. Mwen ka esplike kijan pou itilize aplikasyon an, jwenn yon fòmasyon, suiv leson, poze kesyon sou PDF, pase evalyasyon, fè peman sètifika epi kontakte sipò. Mwen pa gen aksè ak done prive kont ou, mwen pa fè devwa oswa egzamen nan plas ou, epi mwen pa ka fè aksyon administrasyon.",
    answerFr: "Bonjour ! Je suis SYNORA AI, le guide numérique de SYNORA Academy. Je peux expliquer comment utiliser la plateforme, trouver une formation, suivre les leçons, poser une question sur un PDF, passer une évaluation, payer un certificat et contacter le support. Je n'accède pas aux données privées de votre compte, je ne réalise pas les devoirs ou examens à votre place et je ne peux pas effectuer d'actions administratives.",
  },
  {
    id: "signup", category: "Compte et inscription",
    triggers: ["inscription", "inscrire", "enskri", "enskipsyon", "kreye kont", "nouveau compte", "creer un compte", "create account", "sign up", "ouvri kont"],
    actions: ["kreye", "ouvri", "kòmanse", "fè", "ranpli", "demare"],
    targets: ["yon kont SYNORA Academy", "kont aprenan mwen", "yon nouvo kont sou platfòm nan", "enskripsyon mwen", "fòm enskripsyon an", "kont pèsonèl mwen", "aksè aprenan mwen", "pwofil aprenan mwen", "enskripsyon sou aplikasyon an", "kont mwen sou SYNORA"],
    answerHt: "Pou kreye kont ou, ouvri paj enskripsyon an sou aplikasyon an epi ranpli enfòmasyon yo mande yo. Itilize yon imèl ou kapab ouvri, paske se li ki sèvi pou kominikasyon kont ou. Apre enskripsyon, konekte ak menm imèl la. Pa pataje modpas oswa kòd verifikasyon.",
    answerFr: "Pour créer un compte, ouvrez la page d'inscription de la plateforme et renseignez les informations demandées. Utilisez une adresse e-mail à laquelle vous avez accès, car elle sert aux communications relatives au compte. Connectez-vous ensuite avec cette même adresse. Ne partagez jamais votre mot de passe ni vos codes de vérification.",
  },
  {
    id: "signin", category: "Compte et inscription",
    triggers: ["connexion", "connecter", "konekte", "login", "sign in", "se connecter", "acceder a mon compte", "antre nan kont", "mwen pa ka konekte"],
    actions: ["konekte", "antre", "ouvri", "reprann aksè ak", "itilize", "jwenn"],
    targets: ["kont SYNORA mwen", "espas aprenan mwen", "pwofil mwen", "paj koneksyon an", "kont mwen apre enskripsyon", "sesyon mwen", "espas pèsonèl mwen", "aplikasyon an apre enskripsyon", "kont etidyan mwen", "paj login nan"],
    answerHt: "Ale sou paj « Connexion », mete imèl ak modpas kont ou, epi suiv etap aplikasyon an mande yo. Verifye adrès imèl la ak modpas la. Si ou toujou pa kapab antre, sèvi ak rekiperasyon modpas la oswa kontakte sipò a. Pa voye modpas ou nan chat.",
    answerFr: "Ouvrez la page « Connexion », saisissez l'adresse e-mail et le mot de passe de votre compte, puis suivez les étapes affichées. Vérifiez l'orthographe de l'adresse et du mot de passe. En cas d'échec persistant, utilisez la récupération du mot de passe ou contactez le support. N'envoyez jamais votre mot de passe dans le chat.",
  },
  {
    id: "password", category: "Compte et inscription",
    triggers: ["modpas", "mot de passe", "password", "bliye modpas", "oublie mot de passe", "forgot password", "reset password", "rekiperasyon"],
    actions: ["rekipere", "chanje", "refè", "reyinisyalize", "retabli", "jwenn ankò"],
    targets: ["modpas mwen", "aksè kont mwen", "modpas mwen bliye a", "kòd aksè kont lan", "koneksyon mwen", "sekirite kont mwen", "modpas SYNORA mwen", "aksè aprenan mwen", "modpas ki pa mache a", "kont mwen apre blokaj"],
    answerHt: "Sou paj koneksyon an, chèche opsyon rekiperasyon modpas la epi suiv enstriksyon ki parèt yo. Itilize imèl ki asosye ak kont ou. Si imèl rekiperasyon an pa rive, verifye spam/junk epi kontakte sipò. SYNORA AI pap janm mande modpas, PIN oswa OTP ou.",
    answerFr: "Sur la page de connexion, utilisez l'option de récupération du mot de passe et suivez les instructions. Indiquez l'adresse e-mail liée à votre compte. Si le message n'arrive pas, vérifiez les courriers indésirables puis contactez le support. SYNORA AI ne vous demandera jamais votre mot de passe, votre PIN ou votre code OTP.",
  },
  {
    id: "profile", category: "Profil et paramètres",
    triggers: ["profil", "profile", "mon compte", "pwofil", "non mwen", "nom du compte", "name", "langue", "lang", "preferred language", "imel mwen", "email account"],
    actions: ["konsilte", "mete ajou", "modifye", "verifye", "korije", "jere"],
    targets: ["pwofil mwen", "enfòmasyon kont mwen", "lang mwen prefere a", "non ki sou kont mwen", "adrès imèl kont mwen", "paramèt kont mwen", "enfòmasyon pèsonèl mwen", "non mwen sou SYNORA", "preferans lang mwen", "paj pwofil la"],
    answerHt: "Ouvri « Mon profil » oswa « Profil » nan espas aprenan an pou wè enfòmasyon kont ou ak preferans lang ki disponib yo. Non ki te antre lè enskripsyon an fèt pou rete fiks pou pwoteje koerans dosye ak sètifika; si se yon erè reyèl, kontakte administrasyon an pou verifikasyon. Pa voye modpas oswa kòd sekrè.",
    answerFr: "Ouvrez « Mon profil » depuis l'espace apprenant pour consulter les informations du compte et les préférences disponibles, notamment la langue. Le nom saisi lors de l'inscription est destiné à rester fixe pour préserver la cohérence des dossiers et certificats ; en cas d'erreur réelle, contactez l'administration pour vérification. Ne partagez aucun mot de passe ni code secret.",
  },
  {
    id: "catalogue", category: "Formations et catalogue",
    triggers: ["catalogue", "formation", "formations", "kou", "cours", "course", "list of courses", "jwenn yon kou", "trouver une formation", "disponible"],
    actions: ["konsilte", "eksplore", "jwenn", "chèche", "gade", "dekouvri"],
    targets: ["katalòg fòmasyon an", "lis kou ki disponib yo", "yon fòmasyon sou SYNORA", "kou mwen ka swiv yo", "paj fòmasyon yo", "kou ki pibliye yo", "domèn etid ki disponib yo", "fòmasyon ki louvri pou enskripsyon", "deskripsyon yon kou", "kontni katalòg la"],
    answerHt: "Ouvri seksyon « Formations » oswa « Catalogue » a. W ap wè sèlman kou ekip akademik la pibliye epi ki disponib pou aprenan. Chwazi yon kou pou li deskripsyon, nivo, lang ak lòt detay li. Si katalòg la vid, sa vle di pa gen lòt kou ki pibliye pou kounye a.",
    answerFr: "Ouvrez la rubrique « Formations » ou « Catalogue ». Seules les formations publiées par l'équipe pédagogique et accessibles aux apprenants y apparaissent. Sélectionnez un cours pour consulter sa description, son niveau, sa langue et ses détails. Si le catalogue est vide, cela signifie qu'aucune autre formation n'est publiée pour le moment.",
  },
  {
    id: "course-fees", category: "Formations et catalogue",
    triggers: ["prix du cours", "cout formation", "frais de formation", "formation gratuite", "gratuit", "gratis", "peye pou kou", "pri kou", "tarif cours", "frais inscription"],
    actions: ["konnen", "verifye", "konpare", "konsilte", "mande enfòmasyon sou", "jwenn detay sou"],
    targets: ["pri yon fòmasyon", "frè enskripsyon nan kou a", "si kou yo gratis", "frè kou mwen chwazi a", "tarif fòmasyon an", "pri patisipasyon an", "kondisyon finansye kou a", "pri kou sou platfòm nan", "frè aprantisaj yo", "enfòmasyon sou peman kou a"],
    answerHt: "Pri ak kondisyon finansye yo ka varye selon fòmasyon an ak patenarya ki asosye avè l. Li enfòmasyon ki sou paj kou a anvan ou enskri oswa peye. Pa fè okenn transfè sou yon nimewo ki pa parèt nan aplikasyon an oswa ki pa konfime pa ekip SYNORA.",
    answerFr: "Les tarifs et conditions financières peuvent varier selon la formation et les partenariats. Consultez les informations affichées sur la page du cours avant toute inscription ou paiement. N'effectuez aucun transfert vers un numéro qui n'apparaît pas dans l'application ou qui n'a pas été confirmé par l'équipe SYNORA.",
  },
  {
    id: "enrollment", category: "Inscription aux formations",
    triggers: ["inscription au cours", "inscrire a une formation", "enskri nan kou", "enroll", "enrollment", "mwen vle pran kou", "bouton inscription", "enrolled", "deja inscrit"],
    actions: ["enskri", "antre", "kòmanse", "mande aksè ak", "chwazi", "konfime"],
    targets: ["yon fòmasyon", "yon kou ki pibliye", "kou mwen chwazi a", "enskripsyon aprenan an", "parcours aprantisaj mwen", "aksè nan yon kou", "fòmasyon ki nan katalòg la", "kou sou platfòm nan", "nouvo fòmasyon mwen", "enskripsyon nan Academy"],
    answerHt: "Nan katalòg la, chwazi yon kou ki pibliye, ouvri detay li epi sèvi ak bouton enskripsyon an. Ou dwe konekte anvan ou enskri. Aplikasyon an kapab limite yon nouvo enskripsyon pandan gen yon lòt fòmasyon aktif ki poko fini; suiv mesaj ki parèt nan espas aprenan an.",
    answerFr: "Dans le catalogue, sélectionnez une formation publiée, ouvrez sa fiche puis utilisez le bouton d'inscription. Vous devez être connecté. La plateforme peut bloquer une nouvelle inscription lorsqu'une autre formation active n'est pas encore terminée ; suivez le message affiché dans votre espace apprenant.",
  },
  {
    id: "active-course", category: "Inscription aux formations",
    triggers: ["un seul cours", "deux cours", "plusieurs formations", "active course", "cours actif", "autre formation", "nouveau cours bloque", "poukisa m pa ka enskri", "fini kou aktyel"],
    actions: ["enskri nan", "kòmanse", "chanje pou", "ajoute", "ouvri", "aksede ak"],
    targets: ["yon dezyèm kou pandan yon lòt aktif", "plizyè fòmasyon an menm tan", "yon lòt fòmasyon", "nouvo kou anvan mwen fini ansyen an", "kou ki vin apre a", "yon lòt enskripsyon", "yon nouvo parcours", "plis pase yon kou aktif", "enskripsyon apre kou aktyèl la", "fòmasyon ki vini apre a"],
    answerHt: "SYNORA Academy mete yon règ pwogresyon: si ou gen yon fòmasyon aktif, ou dwe konplete leson obligatwa yo ak evalyasyon obligatwa yo anvan ou kapab pase nan pwochen fòmasyon an. Gade espas aprenan an pou wè sa ki poko fini.",
    answerFr: "SYNORA Academy applique une règle de progression : lorsqu'une formation est active, vous devez terminer les leçons obligatoires et réussir les évaluations obligatoires avant de passer à une autre formation. Consultez votre espace apprenant pour identifier les éléments qui restent à terminer.",
  },
  {
    id: "student-dashboard", category: "Espace apprenant",
    triggers: ["espace apprenant", "dashboard", "tableau de bord", "espas aprenan", "student area", "mes cours", "mon apprentissage", "rezilta mwen", "paj elèv"],
    actions: ["ouvri", "konsilte", "itilize", "navige nan", "jwenn", "konprann"],
    targets: ["espas aprenan mwen", "tablodbò etidyan an", "fòmasyon mwen yo", "pwogrè akademik mwen", "rezilta mwen yo", "istwa evalyasyon mwen", "sètifika mwen yo", "demann mwen yo", "paj aprenan an", "espas pèsonèl mwen"],
    answerHt: "Konekte epi ouvri « Espace apprenant » oswa « Mon espace ». La ou kapab wè fòmasyon ou yo, pwogrè leson yo, rezilta evalyasyon, demann peman/sètifika ak sètifika ki deja asosye ak kont ou. SYNORA AI pa ka wè done prive sa yo nan plas ou.",
    answerFr: "Connectez-vous puis ouvrez « Espace apprenant » ou « Mon espace ». Vous pouvez y consulter vos formations, la progression des leçons, les résultats d'évaluation, les démarches de paiement et de certificat ainsi que les certificats associés à votre compte. SYNORA AI ne peut pas consulter ces données privées à votre place.",
  },
  {
    id: "progress", category: "Progression et leçons",
    triggers: ["progression", "progres", "lecon terminee", "lesson complete", "module", "avancement", "poukisa kou a bloke", "next lesson", "etap aprantisaj"],
    actions: ["swiv", "verifye", "konplete", "kontwole", "konprann", "kontinye"],
    targets: ["pwogrè mwen nan kou a", "leson obligatwa yo", "modil mwen yo", "etap aprantisaj yo", "pousantaj avansman mwen", "sa ki rete pou fini", "kondisyon pou konplete kou a", "eta fòmasyon mwen", "pwogrè aprenan mwen", "leson ki poko valide yo"],
    answerHt: "Nan espas aprenan an, chak fòmasyon montre kantite leson obligatwa ki fini ak evalyasyon obligatwa ki reyisi. Pou konplete yon kou, ou dwe fini tout leson obligatwa ki pibliye epi reyisi evalyasyon obligatwa yo. Louvri kou a pou kontinye kote ou te rete a.",
    answerFr: "Dans l'espace apprenant, chaque formation indique le nombre de leçons obligatoires terminées et d'évaluations obligatoires réussies. Pour achever un cours, vous devez terminer toutes les leçons obligatoires publiées et réussir les évaluations obligatoires. Ouvrez le cours pour reprendre votre progression.",
  },
  {
    id: "lesson-access", category: "Progression et leçons",
    triggers: ["lecon", "lesson", "modil kou", "chapitre du cours", "ouvrir lesson", "kontinye leson", "paj leson", "course page"],
    actions: ["ouvri", "konsilte", "kontinye", "reprann", "jwenn", "navige nan"],
    targets: ["yon leson nan kou mwen", "leson mwen te kòmanse a", "modil kou a", "paj leson an", "leson obligatwa yo", "kontni aprantisaj la", "leson ki rete yo", "materyèl kou a", "chapit fòmasyon an", "parcours leson mwen"],
    answerHt: "Ale nan espas aprenan an, chwazi fòmasyon ou enskri ladan l epi klike sou « Continuer » oswa sou leson ki parèt la. Swiv lòd modil yo. Si yon leson pa parèt, verifye si kou a pibliye epi si ou gen aksè ak fòmasyon sa a.",
    answerFr: "Ouvrez votre espace apprenant, sélectionnez la formation à laquelle vous êtes inscrit puis cliquez sur « Continuer » ou sur la leçon affichée. Suivez l'ordre des modules. Si une leçon n'apparaît pas, vérifiez que le cours est publié et que vous y avez accès.",
  },
  {
    id: "pdf", category: "Documents et PDF",
    triggers: ["pdf", "document pdf", "livre", "support de cours", "telecharger document", "lecture document", "dokiman", "fichye pdf"],
    actions: ["ouvri", "li", "konsilte", "jwenn", "itilize", "retounen sou"],
    targets: ["dokiman PDF yon leson", "liv kou a", "materyèl pedagojik la", "dokiman ki nan fòmasyon an", "fichye PDF la", "sipò kou a", "dokiman pou li a", "resous leson an", "PDF nan espas aprenan an", "kontni dokimantè kou a"],
    answerHt: "Ouvri kou a nan espas aprenan an, chwazi leson ki gen dokiman an epi konsilte PDF la. Si PDF la pa ouvri, eseye rafrechi paj la, verifye koneksyon entènèt ou oswa itilize yon lòt navigatè. Pou yon pwoblèm ki pèsiste, voye non kou a ak paj ki bay erè a bay sipò.",
    answerFr: "Ouvrez le cours depuis votre espace apprenant, sélectionnez la leçon qui contient le document puis consultez le PDF. S'il ne s'ouvre pas, actualisez la page, vérifiez votre connexion ou essayez un autre navigateur. Si le problème persiste, indiquez au support le nom du cours et la page concernée.",
  },
  {
    id: "pdf-questions", category: "Documents et PDF",
    triggers: ["question sur pdf", "questions sur ce pdf", "poze kesyon", "poser une question", "book questions", "question formateur", "repons sou pdf", "pdf reply"],
    actions: ["poze", "ekri", "voye", "soumet", "jwenn repons pou", "swiv"],
    targets: ["yon kesyon sou PDF la", "yon kesyon bay fòmatè a", "kesyon mwen sou dokiman an", "repons sou paj PDF la", "espas kesyon dokiman an", "kesyon akademik sou leson an", "yon kestyon ak nimewo paj la", "konvèsasyon sou PDF la", "repons fòmatè a", "kesyon nan leson dokiman an"],
    answerHt: "Nan leson ki gen PDF la, ale nan seksyon « Questions sur ce PDF ». Ekri kesyon ou, epi ajoute nimewo paj la si sa itil. Etidyan ki enskri nan kou a kapab poze kesyon; fòmatè ki responsab la oswa administrasyon ki otorize kapab reponn. SYNORA AI pa ranplase fòmatè a.",
    answerFr: "Dans la leçon qui contient le PDF, ouvrez la section « Questions sur ce PDF ». Rédigez votre question et ajoutez le numéro de page si nécessaire. Les apprenants inscrits peuvent poser des questions ; le formateur responsable ou un administrateur autorisé peut répondre. SYNORA AI ne remplace pas le formateur.",
  },
  {
    id: "assessments", category: "Évaluations",
    triggers: ["evaluation", "évaluation", "assessment", "quiz", "examen", "test", "epreuve", "tès", "evalyasyon", "passer examen"],
    actions: ["ouvri", "pase", "konprann", "konsilte", "prepare pou", "konnen règ"],
    targets: ["yon evalyasyon nan kou a", "tès aprantisaj mwen", "konsiy egzamen an", "evalyasyon obligatwa yo", "pati egzamen an", "kesyon evalyasyon yo", "paj evalyasyon an", "modalite tès la", "règ evalyasyon an", "travay evalyasyon sou platfòm nan"],
    answerHt: "Ouvri evalyasyon an depi leson oswa kou ki konsène a, epi li tout konsiy yo anvan ou kòmanse. Evalyasyon yo òganize pa fòmatè responsab la. Gen evalyasyon ki gen règ espesyal oswa yon sèl tantativ; toujou verifye sa ki ekri sou ekran an. Mwen ka esplike pwosedi a, men mwen pa bay repons egzamen.",
    answerFr: "Ouvrez l'évaluation depuis la leçon ou le cours concerné et lisez toutes les consignes avant de commencer. Les évaluations sont organisées par le formateur responsable. Certaines comportent des règles particulières ou une seule tentative ; vérifiez toujours les indications affichées. Je peux expliquer la procédure, mais pas fournir les réponses de l'examen.",
  },
  {
    id: "passing-score", category: "Évaluations",
    triggers: ["80%", "80 %", "seuil de reussite", "passing score", "note minimum", "pase evalyasyon", "nòt minimòm", "score requis", "reyisi"],
    actions: ["konnen", "verifye", "konprann", "kalkile", "jwenn", "atenn"],
    targets: ["nòt minimòm pou reyisi", "pousantaj pasaj la", "seuil de réussite", "nòt 80 pousan an", "kondisyon pou pase evalyasyon", "pwen pou valide kou a", "score ki nesesè a", "rezilta ki konsidere reyisi", "règ nòt minimòm nan", "kondisyon akademik pou reyisit"],
    answerHt: "Règ jeneral ki tabli nan SYNORA Academy se omwen 80 % pou yon evalyasyon obligatwa, men yon kou ka fikse yon nivo ki pi wo. Se nòt ak kondisyon ki parèt sou evalyasyon an ki dwe gide w. Revize leson yo anvan ou soumèt repons ou.",
    answerFr: "La règle générale de SYNORA Academy est un minimum de 80 % pour une évaluation obligatoire, mais un cours peut fixer un seuil supérieur. Référez-vous toujours au seuil et aux conditions affichés dans l'évaluation. Révisez les leçons avant de soumettre vos réponses.",
  },
  {
    id: "retake", category: "Évaluations",
    triggers: ["reprendre", "retake", "nouvelle tentative", "echwe", "echèk", "echwe evalyasyon", "failed assessment", "repasser test", "repran egzamen"],
    actions: ["repran", "refè", "retounen sou", "mande yon lòt tantativ pou", "kontinye", "amelyore"],
    targets: ["yon evalyasyon mwen echwe", "yon tès mwen pa reyisi", "tantativ evalyasyon mwen", "nòt ki anba minimòm nan", "evalyasyon ki rete pou pase a", "yon tès apre echèk", "pati evalyasyon an ankò", "rezilta evalyasyon mwen", "posiblite pou repase", "evalyasyon mwen bezwen repran"],
    answerHt: "Lè yon evalyasyon pa reyisi, aplikasyon an ka pèmèt ou fè yon lòt tantativ selon règ evalyasyon an. Evalyasyon ki deja reyisi yo rete valide epi yo pa bezwen repran. Tcheke mesaj ki parèt sou paj evalyasyon an; si tantativ la bloke pa erè, kontakte sipò.",
    answerFr: "Lorsqu'une évaluation n'est pas réussie, la plateforme peut permettre une nouvelle tentative selon les règles de cette évaluation. Les évaluations déjà réussies restent validées et ne doivent pas être repassées. Consultez le message affiché ; si une tentative est bloquée par erreur, contactez le support.",
  },
  {
    id: "exam-exit", category: "Évaluations",
    triggers: ["quitter examen", "sortir examen", "fermer quiz", "kite evalyasyon", "quit assessment", "close exam", "perdre tentative", "one attempt", "yon tantativ"],
    actions: ["konnen konsekans lè m", "konprann sa k rive si m", "evite pwoblèm lè m", "verifye règ pou", "jere sitiyasyon lè m", "prepare pou"],
    targets: ["kite paj evalyasyon an", "fèmen egzamen an anvan fen", "soti nan quiz la", "rafrechi paj pandan egzamen", "pèdi yon tantativ", "fèmen navigatè pandan tès", "kite evalyasyon an anvan soumèt", "retounen sou egzamen an", "yon tès ki gen yon sèl tantativ", "entèripsyon pandan evalyasyon"],
    answerHt: "Kite paj la oswa fèmen navigatè a pandan yon evalyasyon ka fè tantativ aktyèl la fini selon paramèt evalyasyon an. Si rezilta a pa reyisi, sistèm nan ka pèmèt ou repran evalyasyon an; evalyasyon ou deja reyisi yo rete valide epi yo pa ka repran. Li enstriksyon yo anvan ou kòmanse. Si yon pwoblèm teknik bloke tantativ ou, kontakte sipò ak detay kou a.",
    answerFr: "Quitter la page ou fermer le navigateur pendant une évaluation peut clôturer la tentative en cours selon les paramètres de l'évaluation. Si le résultat est insuffisant, le système peut permettre une nouvelle tentative ; une évaluation déjà réussie reste validée et ne peut pas être repassée. Lisez les consignes avant de commencer. En cas de blocage dû à un problème technique, contactez le support en précisant le cours concerné.",
  },
  {
    id: "results", category: "Résultats",
    triggers: ["resultat", "résultat", "note", "score", "historique tentative", "mes evaluations", "mon score", "réussi", "failed", "rezilta evalyasyon"],
    actions: ["konsilte", "gade", "verifye", "swiv", "konprann", "jwenn"],
    targets: ["rezilta evalyasyon mwen", "nòt mwen yo", "istwa tantativ mwen", "score mwen", "evalyasyon mwen reyisi yo", "evalyasyon mwen echwe yo", "rezime akademik mwen", "pwen mwen nan kou a", "nòt nan espas aprenan an", "dosye rezilta mwen"],
    answerHt: "Konekte epi ouvri espas aprenan an. Seksyon « Résultats des évaluations » la montre nòt, dat, kantite tantativ ak si evalyasyon an reyisi oswa si li rete pou repran. SYNORA AI pa gen aksè pou verifye rezilta prive ou; se tablodbò ou oswa administrasyon an ki ka konfime yo.",
    answerFr: "Connectez-vous puis ouvrez votre espace apprenant. La section « Résultats des évaluations » affiche les notes, les dates, le nombre de tentatives et le statut de réussite. SYNORA AI n'a pas accès à vos résultats privés ; consultez votre tableau de bord ou contactez l'administration pour une vérification.",
  },
  {
    id: "certificate-eligibility", category: "Certificats",
    triggers: ["certificat", "certificate", "attestation", "sètifika", "diplome", "diplôme", "eligibilite certificat", "obtenir certificat"],
    actions: ["jwenn", "mande", "konnen kondisyon pou", "verifye dwa pou", "prepare demann pou", "konprann etap pou"],
    targets: ["sètifika kou mwen an", "yon sètifika SYNORA", "attestation de formation", "sètifika fòmasyon mwen", "dokiman ki pwouve kou mwen fini", "dwa mwen pou yon sètifika", "sètifika pou chak kou", "demann sètifika aprenan an", "kondisyon pou resevwa sètifika", "sètifika akademik mwen"],
    answerHt: "Chak fòmasyon ki aktive opsyon sètifika gen pwòp sètifika pa li. Ou dwe fini tout leson obligatwa yo, reyisi tout evalyasyon obligatwa yo epi gen peman an verifye. Apre sa, ou soumèt demann lan ak imèl kont ou. Sètifika a pa otomatikman valide anvan administrasyon an verifye dosye a.",
    answerFr: "Chaque formation qui propose un certificat possède son propre certificat. Vous devez terminer toutes les leçons obligatoires, réussir les évaluations obligatoires et faire vérifier le paiement. Vous soumettez ensuite la demande avec l'adresse e-mail de votre compte. Le certificat n'est pas validé automatiquement avant le contrôle administratif du dossier.",
  },
  {
    id: "certificate-fee", category: "Certificats et paiements",
    triggers: ["250 gds", "250 gourdes", "frais certificat", "prix certificat", "cout certificat", "pri setifika", "frè sètifika", "certificate fee"],
    actions: ["konnen", "verifye", "peye", "konsilte", "konprann", "jwenn detay sou"],
    targets: ["pri sètifika a", "frè pou yon sètifika", "montan 250 GDS la", "kout dokiman sètifika a", "tarif sètifika kou mwen an", "frè administratif sètifika a", "pri pou chak kou", "montan pou resevwa sètifika", "kondisyon frè yo", "peman ki asosye ak sètifika"],
    answerHt: "Frè referans ki parèt pou yon sètifika se 250 GDS pa fòmasyon. Gen kou oswa patenarya ki kapab gen kondisyon diferan; se montan ki parèt nan espas aprenan an pou kou ou a ki dwe sèvi kòm referans anvan ou peye.",
    answerFr: "Les frais de référence affichés pour un certificat sont de 250 GDS par formation. Certains cours ou partenariats peuvent prévoir des conditions différentes ; le montant indiqué dans votre espace apprenant pour le cours concerné fait foi avant le paiement.",
  },
  {
    id: "payment-methods", category: "Paiements",
    triggers: ["moncash", "natcash", "payment", "paiement", "peman", "peye", "transfert", "transfere lajan", "numero destinataire", "numéro de réception"],
    actions: ["fè", "konnen kijan pou fè", "konfime", "verifye", "chwazi", "itilize"],
    targets: ["peman sètifika a", "transfè MonCash la", "transfè NatCash la", "nimewo resepsyon an", "metòd peman ki disponib yo", "peman nan espas aprenan an", "transfè lajan pou sètifika", "pwosedi peman manyèl la", "peman mwen sou SYNORA", "enfòmasyon pou peye"],
    answerHt: "Peman sètifika yo fèt manyèlman atravè MonCash oswa NatCash lè opsyon sa yo parèt pou kou a. Itilize sèlman nimewo resepsyon ki afiche nan aplikasyon an. Ranpli non ak nimewo telefòn moun ki peye a epi telechaje resi a. Pa janm voye PIN, modpas oswa OTP.",
    answerFr: "Les paiements de certificats sont traités manuellement par MonCash ou NatCash lorsque ces options sont proposées pour le cours. Utilisez uniquement le numéro de réception affiché dans l'application. Renseignez le nom et le téléphone du payeur, puis téléversez le reçu. Ne communiquez jamais votre PIN, votre mot de passe ou votre code OTP.",
  },
  {
    id: "payment-proof", category: "Paiements",
    triggers: ["recu", "reçu", "justificatif", "preuve paiement", "resi", "foto resi", "upload receipt", "televerser", "telechaje resi", "reference paiement"],
    actions: ["voye", "telechaje", "soumet", "ajoute", "korije", "verifye"],
    targets: ["prèv peman mwen", "resi MonCash mwen", "resi NatCash mwen", "foto transfè a", "fichye PDF resi a", "referans tranzaksyon an", "dokiman ki pwouve peman", "justificatif nan aplikasyon an", "resèt peman sètifika a", "dosye prèv peman an"],
    answerHt: "Nan espas aprenan an, nan seksyon peman sètifika a, ranpli enfòmasyon moun ki peye a epi telechaje foto oswa PDF resi a selon sa fòm nan mande. Verifye fichye a lizib anvan ou soumèt. Pa voye PIN oswa modpas nan okenn prèv.",
    answerFr: "Dans votre espace apprenant, ouvrez la section de paiement du certificat, renseignez les informations du payeur puis téléversez la photo ou le PDF du reçu selon le formulaire. Vérifiez que le document est lisible avant l'envoi. N'incluez jamais votre PIN ni votre mot de passe.",
  },
  {
    id: "payment-status", category: "Paiements",
    triggers: ["paiement en attente", "pending payment", "peman an atant", "peman poko verifye", "paiement refuse", "payment status", "verification transfert", "pa valide peman"],
    actions: ["konnen", "verifye", "swiv", "konprann", "jwenn nouvèl sou", "mande enfòmasyon sou"],
    targets: ["eta peman mwen", "peman ki an atant lan", "verifikasyon transfè mwen", "resi mwen soumèt la", "demann peman sètifika a", "peman ki poko konfime a", "rezilta verifikasyon peman an", "peman mwen te voye a", "dosye MonCash/NatCash mwen", "eta tranzaksyon an"],
    answerHt: "Apre ou soumèt prèv la, peman an rete an atant jiskaske administrasyon an verifye transfè a toutbon. SYNORA AI pa ka konfime yon tranzaksyon ni chanje estati peman. Gade espas aprenan an; si li pran twòp tan oswa gen yon erè, kontakte synora509@gmail.com ak referans peman an, san enfòmasyon sekrè.",
    answerFr: "Après l'envoi du justificatif, le paiement reste en attente jusqu'à la vérification effective du transfert par l'administration. SYNORA AI ne peut ni confirmer une transaction ni modifier son statut. Consultez votre espace apprenant ; en cas de retard ou d'erreur, contactez synora509@gmail.com avec la référence, sans information secrète.",
  },
  {
    id: "certificate-request", category: "Certificats",
    triggers: ["demande certificat", "request certificate", "mande sètifika", "soumettre demande", "imel certificat", "email certificat", "24 heures", "24h"],
    actions: ["soumèt", "fè", "swiv", "konnen kijan pou fè", "konfime", "prepare"],
    targets: ["demann sètifika mwen", "fòm demann sètifika a", "adrès imèl pou resevwa sètifika", "demann apre peman an verifye", "etap pou resevwa sètifika", "pwosedi 24 èdtan an", "demann sètifika pou kou fini", "imèl ki asosye ak kont mwen", "dosye sètifika mwen", "demann administratif aprenan an"],
    answerHt: "Lè fòmasyon an fini, tout evalyasyon obligatwa yo reyisi epi peman an verifye, espas aprenan an montre fòm demann sètifika a. Itilize menm imèl ki asosye ak kont SYNORA ou. Administrasyon an verifye dosye konplè a; delè ki anonse a se jiska 24 èdtan apre resepsyon dosye konplè ak verifyab la.",
    answerFr: "Lorsque la formation est terminée, que les évaluations obligatoires sont réussies et que le paiement est vérifié, le formulaire de demande apparaît dans l'espace apprenant. Utilisez la même adresse e-mail que celle de votre compte SYNORA. L'administration vérifie le dossier complet ; le délai annoncé est de 24 heures maximum après réception d'un dossier complet et vérifiable.",
  },
  {
    id: "certificate-email", category: "Certificats",
    triggers: ["email du compte", "adresse email", "imel kont", "imel mwen", "wrong email", "autre email", "recipient email", "courriel certificat"],
    actions: ["konfime", "itilize", "korije", "verifye", "mete", "jwenn"],
    targets: ["imèl kont SYNORA mwen", "adrès ki resevwa sètifika a", "imèl pou demann sètifika", "adrès imel aprenan an", "imèl ki lye ak kont lan", "imèl mwen te bay nan enskripsyon", "adrès imel pou voye dokiman an", "imèl rekiperasyon mwen", "destinataire sètifika a", "adrès e-mail pwofil la"],
    answerHt: "Pou demann sètifika, ou dwe antre menm adrès imèl ki asosye ak kont SYNORA Academy ou konekte ladan l. Si adrès kont lan pa bon oswa ou bezwen chanje li, pa mete yon lòt imèl nan demann sètifika a; kontakte sipò pou verifye chanjman kont lan.",
    answerFr: "Pour une demande de certificat, vous devez utiliser la même adresse e-mail que celle du compte SYNORA Academy connecté. Si l'adresse du compte est incorrecte ou doit être modifiée, n'inscrivez pas une autre adresse dans la demande de certificat ; contactez le support pour vérifier la modification du compte.",
  },
  {
    id: "certificate-rejected", category: "Certificats",
    triggers: ["demande rejetee", "rejected", "refuse certificat", "sètifika refize", "korije demann", "resubmit", "reappliquer", "demande en erreur"],
    actions: ["konprann", "korije", "refè", "soumèt ankò", "mande verifikasyon sou", "swiv"],
    targets: ["demann sètifika mwen ki refize a", "nòt administrasyon an", "rezon rejè dosye a", "demann ki bezwen korije a", "yon nouvo demann sètifika", "dokiman mwen dwe korije", "estati rejte a", "pwosedi apre yon rejè", "demann mwen apre koreksyon", "dosye sètifika ki pa valide a"],
    answerHt: "Si administrasyon an rejte demann lan, li nòt oswa rezon yo mete sou dosye a nan espas aprenan an. Korije sa ki manke oswa ki pa kòrèk, epi soumèt demann lan ankò si aplikasyon an pèmèt sa. Si rezon an pa klè, kontakte ekip la ak referans dosye a.",
    answerFr: "Si l'administration rejette la demande, consultez la note ou le motif indiqué dans votre espace apprenant. Corrigez les éléments manquants ou inexacts, puis soumettez à nouveau la demande si la plateforme le permet. Si le motif n'est pas clair, contactez l'équipe avec la référence du dossier.",
  },
  {
    id: "certificate-validation", category: "Certificats",
    triggers: ["verifier certificat", "verification certificat", "certificate verification", "validite certificat", "code certificat", "verify certificate", "QR certificat", "qr code"],
    actions: ["verifye", "tcheke", "konfime", "valide", "eskane", "konsilte"],
    targets: ["validite yon sètifika", "kòd sètifika mwen", "sètifika sou entènèt", "QR code sètifika a", "otantisite dokiman an", "sètifika yon etidyan", "paj verifikasyon sètifika a", "estati yon sètifika", "referans sètifika a", "dokiman akademik SYNORA"],
    answerHt: "Sèvi ak paj verifikasyon sètifika a epi antre oswa ouvri kòd verifikasyon ki sou dokiman an; si QR code la prezan, eskane li pou ale sou paj ofisyèl la. Paj la montre estati sètifika ki anrejistre a. SYNORA AI pa ka valide yon sètifika nan chat la.",
    answerFr: "Utilisez la page de vérification du certificat et saisissez ou ouvrez le code de vérification imprimé sur le document ; si un QR code est présent, scannez-le pour accéder à la page officielle. La page affiche le statut enregistré. SYNORA AI ne peut pas valider un certificat dans le chat.",
  },
  {
    id: "instructor-application", category: "Formateurs",
    triggers: ["devenir formateur", "candidature formateur", "apply instructor", "fòmatè", "formateur", "enseignant", "appliquer formateur", "espas formateur"],
    actions: ["vin", "aplike pou", "soumèt kandidati pou", "konnen kondisyon pou", "jwenn enfòmasyon sou", "mande aksè kòm"],
    targets: ["fòmatè SYNORA Academy", "wòl fòmatè", "fòm kandidati fòmatè a", "pwofil ansèyman mwen", "kandidati kòm anseyan", "paj pou vin fòmatè", "aksè espas formateur", "pwosesis rekritman fòmatè", "fonksyon fòmatè sou platfòm nan", "kondisyon pou anseye sou Academy"],
    answerHt: "Pou aplike kòm fòmatè, ouvri paj « Devenir formateur » oswa « Candidature formateur » epi ranpli fòm lan ak enfòmasyon pwofesyonèl ki mande yo. Soumèt yon kandidati pa vle di aksè a apwouve otomatikman; ekip la dwe egzamine li. Pou suiv yon dosye, kontakte sipò.",
    answerFr: "Pour candidater comme formateur, ouvrez la page « Devenir formateur » ou « Candidature formateur » et renseignez les informations professionnelles demandées. Le dépôt d'une candidature ne donne pas automatiquement accès à l'espace formateur ; l'équipe doit l'examiner. Pour le suivi, contactez le support.",
  },
  {
    id: "instructor-tools", category: "Formateurs",
    triggers: ["espas formateur", "dashboard formateur", "gestion cours formateur", "instructor dashboard", "formateur questions pdf", "ajouter evaluation", "gestion evaluation"],
    actions: ["ouvri", "itilize", "jere", "konsilte", "konprann", "jwenn"],
    targets: ["espas fòmatè a", "zouti pedagojik fòmatè yo", "evalyasyon kou mwen yo", "kesyon aprenan yo sou PDF", "fòmasyon ki atribye avè m", "tablodbò fòmatè a", "aktivite ansèyman mwen", "kesyon ki rete san repons", "paramèt kou yo", "paj jesyon fòmatè a"],
    answerHt: "Espas fòmatè a disponib sèlman pou kont ki resevwa wòl ak otorizasyon fòmatè. Dapre fòmasyon ki atribye a, fòmatè a kapab jere evalyasyon epi reponn kesyon aprenan yo sou PDF. Si ou pa wè espas la oswa yon kou ki dwe atribye ba ou, kontakte administrasyon an.",
    answerFr: "L'espace formateur est réservé aux comptes auxquels le rôle et les autorisations de formateur ont été attribués. Selon les formations assignées, le formateur peut gérer les évaluations et répondre aux questions des apprenants sur les PDF. Si l'espace ou un cours attendu n'apparaît pas, contactez l'administration.",
  },
  {
    id: "technical", category: "Assistance technique",
    triggers: ["bug", "erreur", "error", "pa mache", "ne fonctionne pas", "bloque", "bloke", "page blanche", "loading", "chargement", "aplikasyon an pa ouvri", "site inaccessible"],
    actions: ["rezoud", "rapòte", "konprann", "korije", "jere", "mande èd pou"],
    targets: ["yon pwoblèm teknik", "yon erè sou aplikasyon an", "paj ki pa ouvri a", "bouton ki pa mache a", "pwoblèm koneksyon an", "paj ki rete vid la", "pwoblèm sou telefòn mwen", "pwoblèm sou òdinatè mwen", "sit la ki pa chaje", "blokaj sou SYNORA Academy"],
    answerHt: "Eseye rafrechi paj la, verifye koneksyon entènèt ou, fèmen epi relouvri navigatè a, oswa eseye yon navigatè ajou. Si pwoblèm nan kontinye, ekri synora509@gmail.com ak non paj la, sa ou t ap eseye fè, mesaj erè a ak kalite aparèy la. Pa voye modpas oswa kòd sekrè.",
    answerFr: "Essayez d'actualiser la page, vérifiez votre connexion, fermez puis rouvrez le navigateur ou essayez un navigateur à jour. Si le problème persiste, écrivez à synora509@gmail.com en indiquant la page, l'action tentée, le message d'erreur et le type d'appareil. N'envoyez aucun mot de passe ni code secret.",
  },
  {
    id: "support", category: "Contact et assistance",
    triggers: ["contact", "support", "assistance", "aide humaine", "kontak", "rele", "telephone", "imel sipò", "email support", "synora509"],
    actions: ["kontakte", "ekri", "rele", "mande asistans nan", "voye mesaj bay", "jwenn èd nan men"],
    targets: ["ekip sipò SYNORA", "administrasyon Academy", "sèvis asistans lan", "sipò teknik la", "ekip platfòm nan", "adrès imèl ofisyèl la", "nimewo telefòn sipò a", "yon moun nan ekip la", "responsab dosye mwen", "SYNORA Academy"],
    answerHt: "Ou kapab ekri ekip SYNORA Academy nan synora509@gmail.com oswa rele +509 4208 9932. Eksplike pwoblèm nan, non paj oswa kou ki konsène a, epi mete referans dosye a si genyen. Pa voye modpas, PIN, OTP oswa enfòmasyon bankè.",
    answerFr: "Vous pouvez écrire à l'équipe SYNORA Academy à synora509@gmail.com ou appeler le +509 4208 9932. Décrivez le problème, la page ou le cours concerné et ajoutez une référence de dossier si nécessaire. N'envoyez aucun mot de passe, PIN, OTP ou renseignement bancaire.",
  },
  {
    id: "privacy", category: "Confidentialité et données",
    triggers: ["confidentialite", "privacy", "donnees personnelles", "data", "vi prive", "enfomasyon prive", "supprimer compte", "delete account", "droit donnees"],
    actions: ["konsilte", "konprann", "pwoteje", "mande enfòmasyon sou", "jwenn detay sou", "fè demann pou"],
    targets: ["politik konfidansyalite a", "done pèsonèl mwen", "enfòmasyon kont mwen", "dwa mwen sou done yo", "efase kont mwen", "demann aksè ak done mwen", "itilizasyon mesaj mwen yo", "sekirite done mwen", "pwoteksyon vi prive sou SYNORA", "règ sou enfòmasyon pèsonèl"],
    answerHt: "Ou kapab li « Politique de confidentialité » nan pye paj aplikasyon an. Pou mande aksè, koreksyon oswa efasman done kont ou, ekri synora509@gmail.com. SYNORA AI pa ka efase oswa chanje dosye prive; ekip la ap verifye demann lan. Pa antre enfòmasyon sansib nan chat la.",
    answerFr: "Consultez la « Politique de confidentialité » depuis le pied de page. Pour demander l'accès, la rectification ou la suppression des données de votre compte, écrivez à synora509@gmail.com. SYNORA AI ne peut pas modifier ou supprimer un dossier privé ; l'équipe examinera la demande. Ne saisissez pas d'informations sensibles dans le chat.",
  },
  {
    id: "legal", category: "Informations institutionnelles",
    triggers: ["statut legal", "legalement enregistre", "institution", "qui est synora", "synora tech", "registre", "legal notice", "mentions legales", "kiyes ki kreye", "responsable plateforme"],
    actions: ["konnen", "konprann", "verifye", "konsilte", "jwenn enfòmasyon sou", "li"],
    targets: ["estati legal SYNORA Academy", "SYNORA Tech", "enfòmasyon legal platfòm nan", "responsab pwojè a", "mansyon legal yo", "idantite enstitisyonèl Academy", "diferans ant Academy ak Tech", "sitiyasyon legal pwojè a", "dokiman legal yo", "prezantasyon ofisyèl SYNORA"],
    answerHt: "SYNORA Academy se platfòm edikatif dijital pwojè SYNORA Tech la. Dapre enfòmasyon aktyèl ki pibliye sou aplikasyon an, demach legalizasyon SYNORA Tech an Ayiti toujou an kou; nou pa dwe prezante pwojè a kòm yon antrepriz ki deja anrejistre. Ou kapab konsilte paj « Qui sommes-nous ? » ak « Mentions légales » pou detay ki disponib yo.",
    answerFr: "SYNORA Academy est la plateforme éducative numérique du projet mère SYNORA Tech. Selon les informations actuellement publiées dans l'application, les démarches de formalisation de SYNORA Tech en Haïti sont en cours ; le projet ne doit donc pas être présenté comme une entreprise déjà enregistrée. Consultez les pages « Qui sommes-nous ? » et « Mentions légales » pour les informations disponibles.",
  },
];

function normalizeText(value: string) {
  return value
    .toLocaleLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9%+@.\s/-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function detectLanguage(message: string): SynoraGuideLanguage {
  const q = normalizeText(message);
  const htSignals = [
    "mwen", "kijan", "kote", "pou m", "pou mwen", "eske", "tanpri", "bonjou", "bonswa", "sak pase",
    "peman", "setifika", "m pa", "mwen pa", "ki jan", "fomate",
    "aprann", "enskri", "kont mwen", "m ap",
  ];
  const frSignals = [
    "comment", "pourquoi", "comment puis", "est ce", "je", "mon", "ma",
    "mes", "cours", "formation", "certificat", "paiement", "evaluation",
    "connexion", "inscription", "merci", "s il vous plait",
  ];
  const ht = htSignals.reduce((score, term) => score + (q.includes(normalizeText(term)) ? 1 : 0), 0);
  const fr = frSignals.reduce((score, term) => score + (q.includes(normalizeText(term)) ? 1 : 0), 0);
  return ht > fr ? "ht" : "fr";
}

export function isAcademicWorkRequest(message: string) {
  const q = normalizeText(message);
  const asksToProduce = /\b(fais|fait|faire|redige|ecris|reponds|resous|corrige|complete|produis|donne moi|fe|ekri|reponn|rezoud|korije|ranpli|prepare)\b/.test(q);
  const academicTarget = /\b(devoir|devwa|exercice|egzesis|dissertation|memoire|memwa|rapport|rapo|redaction|travay akademik|examen|exam|quiz|repons yo|repons egzamen)\b/.test(q);
  return asksToProduce && academicTarget;
}

function scoreIntent(message: string, intent: KnowledgeIntent) {
  const q = normalizeText(message);
  let score = 0;
  for (const rawTerm of intent.triggers) {
    const term = normalizeText(rawTerm);
    if (term.length < 3) continue;
    if (q.includes(term)) score += term.includes(" ") ? 5 : term.length >= 7 ? 3 : 2;
  }
  for (const rawTarget of intent.targets) {
    const target = normalizeText(rawTarget);
    if (target.length >= 5 && q.includes(target)) score += target.includes(" ") ? 5 : 2;
  }
  for (const rawAction of intent.actions) {
    const action = normalizeText(rawAction);
    if (action.length >= 5 && q.includes(action)) score += 1;
  }
  return score + (score > 0 ? intent.priority || 0 : 0);
}

export function getSynoraGuideAnswer(message: string) {
  if (isAcademicWorkRequest(message)) {
    const ht = detectLanguage(message) === "ht";
    return {
      topic: "academic-boundary",
      category: "Règles académiques",
      reply: ht
        ? "Mwen ka ede w itilize SYNORA Academy, jwenn kou a, konprann konsiy yo oswa poze yon kesyon bay fòmatè a. Men mwen pa kapab fè devwa, ekri redaksyon, rezoud egzèsis oswa reponn egzamen nan plas ou. Pataje pati ou pa konprann nan ak fòmatè a atravè zouti ki prevwa pou sa."
        : "Je peux vous aider à utiliser SYNORA Academy, retrouver le cours, comprendre les consignes ou préparer une question au formateur. Je ne peux toutefois pas faire un devoir, rédiger une dissertation, résoudre un exercice ou répondre à un examen à votre place. Utilisez les ressources pédagogiques et l'espace de questions prévu pour échanger avec le formateur.",
    };
  }

  const ranked = INTENTS
    .map((intent) => ({ intent, score: scoreIntent(message, intent) }))
    .sort((a, b) => b.score - a.score);

  if (!ranked.length || ranked[0].score < 2) {
    const ht = detectLanguage(message) === "ht";
    return {
      topic: "general-help",
      category: "Orientation générale",
      reply: ht
        ? "Mwen se SYNORA AI, gid dijital SYNORA Academy. Mwen ka ede w sou kont, katalòg, enskripsyon nan kou, leson, PDF, evalyasyon, rezilta, peman, sètifika ak sipò. Di m ki paj ou sou li ak sa ou ta renmen fè. Si se yon dosye prive, kontakte synora509@gmail.com."
        : "Je suis SYNORA AI, le guide numérique de SYNORA Academy. Je peux vous aider concernant le compte, le catalogue, l'inscription aux cours, les leçons, les PDF, les évaluations, les résultats, les paiements, les certificats et l'assistance. Indiquez la page concernée et ce que vous souhaitez faire. Pour un dossier privé, contactez synora509@gmail.com.",
    };
  }

  const selected = ranked[0].intent;
  const language = detectLanguage(message);
  return {
    topic: selected.id,
    category: selected.category,
    reply: language === "ht" ? selected.answerHt : selected.answerFr,
  };
}

export function* generateSynoraQuestionAnswerVariants(): Generator<{
  question: string;
  topic: string;
  answerHt: string;
  answerFr: string;
}> {
  for (const intent of INTENTS) {
    for (const opener of QUESTION_OPENERS) {
      for (const action of intent.actions) {
        for (const target of intent.targets) {
          for (const ending of QUESTION_ENDINGS) {
            yield {
              question: `${opener} ${action} ${target}${ending}`,
              topic: intent.id,
              answerHt: intent.answerHt,
              answerFr: intent.answerFr,
            };
          }
        }
      }
    }
  }
}

export const SYNORA_AI_KNOWLEDGE_TOPIC_COUNT = INTENTS.length;
export const SYNORA_AI_QUESTION_VARIANT_COUNT = INTENTS.reduce(
  (total, intent) =>
    total + QUESTION_OPENERS.length * intent.actions.length * intent.targets.length * QUESTION_ENDINGS.length,
  0,
);
