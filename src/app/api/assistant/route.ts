import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

type ChatMessage = { role: "user" | "assistant"; content: string };

const homeworkPattern = /(fais|fait|faire|r[eé]dige|r[eé]ponds|r[eé]sous|corrige|compl[eè]te|ecris|[eé]cris|compose|produis|donne.?moi).{0,55}(mon|ma|mes|ce|cet|cette|les).{0,30}(devoir|exercice|dissertation|m[eé]moire|rapport|examen|quiz|r[eé]daction|travail)|\b(do my homework|write my essay|solve this (exercise|problem)|answer this (exam|quiz)|complete my assignment)\b|\b(f[eè]\s*(devwa|egz[eè]sis|travay|redaksyon)|ekri\s*(devwa|redaksyon|memwa|rap[oò])|reponn\s*(egzamen|quiz)|rezoud\s*(egz[eè]sis|pwobl[eè]m)|f[eè]\s*(travay|memwa)\s*(a|sa|mwen))\b/i;

function guideFallback(message: string) {
  const q = message.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const has = (pattern: RegExp) => pattern.test(q);

  if (homeworkPattern.test(message)) {
    return "Mwen ka ede w itilize SYNORA Academy, men mwen pa ka fè devwa, egzèsis, redaksyon oswa egzamen nan plas ou. Louvri kou a, revize dokiman an, epi poze kesyon sou pati ou pa konprann nan espas « Kesyon sou PDF sa a » pou fòmatè a ka gide w. / Je peux guider ton utilisation de la plateforme, mais pas réaliser un travail académique à ta place.";
  }
  if (has(/^(salut|bonjour|bonsoir|hello|bonjou|bonswa|sak pase|salye)/)) {
    return "Bonjou ! Mwen se SYNORA AI, asistan gid SYNORA Academy. Mwen ka ede w jwenn fòmasyon, itilize PDF yo, konprann evalyasyon, peman ak sètifika. Ki etap ou bezwen èd ladan l ?";
  }
  if (has(/(inscri|creer.*compte|compte|connexion|connecter|mot de passe|modpas|konekte|enskri|kont mwen|ouvri kont)/)) {
    return "Pou kreye kont ou, ale sou paj « Inscription » epi ranpli enfòmasyon yo ak yon imèl ou kapab ouvri. Si ou deja gen kont, chwazi « Connexion ». Si ou bliye modpas ou, sèvi ak opsyon rekiperasyon ki parèt sou paj koneksyon an. Pa janm pataje modpas ou, PIN oswa kòd OTP. / Pou kreye kont ou, ale nan paj enskripsyon an epi itilize yon imèl ou ka jwenn.";
  }
  if (has(/(cours|formation|catalogue|inscrire.*cours|jwenn.*kou|kou mwen|fòmasyon|fomasyon|modil)/)) {
    return "Pou jwenn yon fòmasyon, ouvri katalòg la oswa seksyon « Formations », chwazi kou ki enterese w la, li prezantasyon li epi swiv bouton enskripsyon an. Apre enskripsyon, antre nan espas aprenan ou pou kontinye kou a. / Louvri le catalogue, choisis la formation et suis la procédure d'inscription.";
  }
  if (has(/(pdf|livre|document|question|fomate|formateur|paj dokiman)/)) {
    return "Nan kou a, ouvri leson ki gen dokiman PDF la. Apre ou fin konsilte dokiman an, sèvi ak seksyon « Questions sur ce PDF » pou poze kesyon; ou ka presize nimewo paj la. Fòmatè ki responsab kou a kapab reponn nan menm espas la. / Dans la leçon PDF, utilise l'espace « Questions sur ce PDF » et indique la page concernée.";
  }
  if (has(/(examen|quiz|evaluation|evalyasyon|note|80\s*%|reuss|repran|retake|echwe)/)) {
    return "Evalyasyon yo sèvi pou verifye sa ou aprann. Li enstriksyon yo, revize leson obligatwa yo epi soumèt repons ou. Pou reyisi, fòk ou jwenn omwen 80 % oswa yon nòt minimòm ki pi wo si kou a fikse sa. Si ou echwe, ou ka repran evalyasyon an selon règ ki aplikab yo; evalyasyon ki deja reyisi yo rete bloke. Mwen ka esplike pwosedi a, men mwen pa bay repons egzamen.";
  }
  if (has(/(certificat|certificate|attestation|s[eè]tifika|sètifika|diplome|diplom)/)) {
    return "Chak fòmasyon gen pwòp sètifika pa li. Anvan ou mande l, ou dwe fini tout leson obligatwa yo epi reyisi evalyasyon yo. Apre sa, soumèt demann lan nan espas ki prevwa a. Ekip administrasyon an verifye dosye a; delè nòmal ki anonse a se jiska 24 èdtan apre resepsyon yon dosye konplè ak verifyab. Frè sètifika a se 250 GDS. Pou verifye yon dosye, kontakte synora509@gmail.com.";
  }
  if (has(/(paiement|payment|natcash|moncash|peye|peman|justificatif|resi|prèv peman|prèv)/)) {
    return "Peman sètifika yo fèt manyèlman atravè MonCash oswa NatCash, selon enfòmasyon ki parèt nan aplikasyon an. Verifye nimewo destinatè a anvan ou voye lajan, epi soumèt prèv peman an nan espas ki prevwa a. Pa janm voye PIN, modpas oswa kòd OTP. Si gen yon erè, kontakte synora509@gmail.com.";
  }
  if (has(/(formateur|enseignant|professeur|espas formateur|ajoute.*cours|publier.*cours|fòmatè|fomate)/)) {
    return "Espas fòmatè a sèvi pou jere kou ki atribye ak fòmatè a, evalyasyon yo ak kesyon etidyan yo sou PDF. Si ou bezwen yon aksè fòmatè oswa ou pa wè yon kou ki dwe atribye ba ou, kontakte synora509@gmail.com. SYNORA AI pa kapab chanje wòl oswa bay aksè.";
  }
  if (has(/(profil|profile|email|imel|nom|non kont|modifye kont|chanje kont)/)) {
    return "Pou enfòmasyon pwofil ou, ouvri seksyon « Profil » oswa « Mon compte » si li disponib nan meni aplikasyon an. Pa voye modpas, PIN oswa kòd verifikasyon nan chat la. Si yon enfòmasyon pa ka modifye oswa li pa kòrèk, kontakte sipò a pou verifikasyon.";
  }
  if (has(/(contact|aide|support|probleme|erreur|bug|pa mache|pa fonksyone|bloke|kontak)/)) {
    return "Pou jwenn asistans yon moun nan ekip la, ekri synora509@gmail.com oswa rele +509 4208 9932. Dekri sa w t ap eseye fè, paj kote pwoblèm nan parèt ak mesaj erè a si genyen. Pa mete modpas, PIN, kòd OTP oswa enfòmasyon bankè nan mesaj la.";
  }
  if (has(/(ki sa ou ka|que peux tu|capabilit|ede mwen|ede m|aide moi|help|asistan)/)) {
    return "Mwen se gid dijital SYNORA Academy. Mwen ka eksplike kijan pou kreye kont, jwenn yon kou, swiv leson, poze kesyon sou PDF, pase evalyasyon, fè peman sètifika epi kontakte sipò. Mwen pa gen aksè ak dosye prive ou, mwen pa fè devwa oswa egzamen, epi mwen pa ka fè aksyon administrasyon nan plas ekip la.";
  }
  return "Mwen se SYNORA AI, asistan gid SYNORA Academy. Di m ki sa w ap eseye fè nan aplikasyon an ak etap kote ou bloke a. Mwen ka gide w sou kont, fòmasyon, PDF, evalyasyon, peman, sètifika ak sipò. / Je peux t'aider à naviguer dans la plateforme et à comprendre ses procédures, mais pas réaliser tes devoirs ou examens.";
}

export async function POST(request: NextRequest) {
  let body: { messages?: ChatMessage[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Message invalide." }, { status: 400 });
  }

  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    return NextResponse.json({ error: "Conversation invalide." }, { status: 400 });
  }

  const messages = body.messages.slice(-12);
  const valid = messages.every(
    (item) =>
      item &&
      (item.role === "user" || item.role === "assistant") &&
      typeof item.content === "string" &&
      item.content.length <= 2000
  );

  if (!valid || messages[messages.length - 1].role !== "user") {
    return NextResponse.json({ error: "Conversation invalide." }, { status: 400 });
  }

  const latest = messages[messages.length - 1].content.trim();
  if (!latest || latest.length > 2000) {
    return NextResponse.json(
      { error: "Le message doit contenir entre 1 et 2 000 caractères." },
      { status: 400 }
    );
  }

  return NextResponse.json({
    reply: guideFallback(latest),
    mode: "guide",
  });
}
