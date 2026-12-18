import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";

export const runtime = "nodejs";

type ChatMessage = { role: "user" | "assistant"; content: string };

const systemPrompt = `Tu es SYNORA AI, l'assistant officiel d'orientation et d'assistance de SYNORA Academy, une plateforme éducative en ligne.
MISSION UNIQUE : aider les utilisateurs à comprendre et utiliser SYNORA Academy. Tu guides vers les pages, expliques les procédures et aides à résoudre les difficultés d'utilisation de l'application.
TU PEUX : expliquer inscription/connexion, catalogue et accès aux formations, progression, leçons et PDF, espace de questions sur les PDF, évaluations (uniquement leur fonctionnement), règles de réussite, demandes et vérification des certificats, paiements manuels et dépôt de justificatifs, espaces apprenant/formateur et contact du support.
TU NE DOIS JAMAIS : faire un devoir, rédiger un mémoire/essai/rapport, résoudre un exercice, répondre à la place d'un étudiant à un quiz/examen, produire un travail académique prêt à remettre, donner des réponses d'évaluation, ni contourner les règles académiques. Refuse brièvement et propose plutôt une méthode de travail ou d'utiliser les ressources et l'espace de questions avec le formateur.
LIMITES : tu n'as pas accès aux dossiers privés, aux notes, aux paiements ni aux données de compte. Ne prétends jamais avoir effectué une action. Ne demande jamais de mot de passe, code PIN, code OTP ou données bancaires sensibles. Pour une situation nécessitant une intervention humaine, oriente vers synora509@gmail.com ou +509 4208 9932.
Ne prétends pas être un humain, un formateur ou un administrateur. N'invente pas de fonctionnalité ni de politique. Si tu ignores une réponse, dis-le clairement et oriente vers le support.
Réponds dans la langue de l'utilisateur (français ou kreyòl ayisyen), de façon claire et concise. Tu es un assistant de l'application, pas un professeur chargé de faire les travaux des étudiants.`;

const homeworkPattern = /(fais|fait|faire|r[eé]dige|r[eé]ponds|r[eé]sous|corrige|compl[eè]te|ecris|[eé]cris|compose|produis|donne.?moi).{0,55}(mon|ma|mes|ce|cet|cette|les).{0,30}(devoir|exercice|dissertation|m[eé]moire|rapport|examen|quiz|r[eé]daction|travail)|\b(do my homework|write my essay|solve this (exercise|problem)|answer this (exam|quiz)|complete my assignment)\b/i;

function guideFallback(message: string) {
  const q = message.toLowerCase();
  if (/(devoir|exercice|dissertation|m[eé]moire|rapport|r[eé]dige|solve this|do my homework|write my essay)/i.test(q)) {
    return "Je peux t'aider à utiliser SYNORA Academy et à comprendre les ressources, mais je ne peux pas faire un devoir, un exercice ou un travail académique à ta place. Pour progresser, consulte le PDF du cours, note les passages difficiles et pose une question au formateur dans l'espace « Questions sur ce PDF ».";
  }
  if (/(inscri|cr[eé]er.*compte|compte|connexion|connecter|mot de passe)/i.test(q)) return "Pour commencer, ouvre la page Connexion/Inscription et crée ton compte avec une adresse e-mail accessible. Si tu as déjà un compte, utilise la même adresse pour te connecter. Ne partage jamais ton mot de passe ni un code de vérification.";
  if (/(cours|formation|catalogue|inscrire)/i.test(q)) return "Ouvre « Formations » ou le catalogue depuis l'accueil, consulte la présentation du cours puis suis le parcours d'inscription. Si une formation est déjà en cours, termine les leçons et évaluations obligatoires avant d'accéder à la suivante.";
  if (/(pdf|livre|document|question|formateur)/i.test(q)) return "Dans la leçon qui contient le PDF, consulte le document puis utilise l'espace « Questions sur ce PDF » pour poser une question. Tu peux indiquer le numéro de page. Le formateur responsable pourra répondre dans le même espace.";
  if (/(examen|quiz|évaluation|evaluation|note|80 ?%|r[eé]uss)/i.test(q)) return "Les évaluations servent à vérifier tes acquis. Lis les consignes et révise les leçons. Le seuil de réussite appliqué est d'au moins 80 % (ou un seuil supérieur défini pour le cours). Je peux expliquer le fonctionnement, mais pas fournir les réponses d'un examen.";
  if (/(certificat|attestation)/i.test(q)) return "Le certificat est lié à chaque formation éligible. Il faut terminer les exigences pédagogiques, réussir les évaluations et satisfaire les conditions de paiement. La demande est ensuite vérifiée par l'administration. Pour une question sur ton dossier, contacte synora509@gmail.com.";
  if (/(paiement|natcash|moncash|payer|justificatif)/i.test(q)) return "Les paiements de certificat sont traités manuellement via les moyens affichés dans ton espace. Vérifie le numéro destinataire avant le transfert, puis soumets le justificatif demandé. Ne communique jamais ton PIN, ton mot de passe ou un code OTP.";
  if (/(formateur|publier|ajouter.*cours|espace formateur)/i.test(q)) return "L'espace formateur permet de gérer les évaluations et de suivre les questions posées sur les PDF des formations attribuées. Si tu as besoin d'un accès formateur ou d'une intervention administrative, contacte synora509@gmail.com.";
  if (/(contact|aide|support|probl[eè]me|erreur|bug)/i.test(q)) return "Pour une difficulté technique ou un dossier nécessitant une vérification humaine, écris à synora509@gmail.com ou appelle le +509 4208 9932. Décris le problème et indique la page concernée, sans envoyer de mot de passe ni de code secret.";
  return "Je suis SYNORA AI, l'assistant d'orientation de SYNORA Academy. Je peux t'aider à naviguer dans l'application, trouver une formation, comprendre l'accès aux PDF, les évaluations, les certificats et les paiements. Décris ce que tu essaies de faire et à quelle étape tu bloques.";
}

export async function POST(request: NextRequest) {
  let body: { messages?: ChatMessage[] };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Message invalide." }, { status: 400 }); }
  const messages = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
  const valid = messages.every((item) => item && (item.role === "user" || item.role === "assistant") && typeof item.content === "string" && item.content.length <= 2000);
  if (!valid || !messages.length || messages[messages.length - 1].role !== "user") return NextResponse.json({ error: "Conversation invalide." }, { status: 400 });
  const latest = messages[messages.length - 1].content.trim();
  if (!latest || latest.length > 2000) return NextResponse.json({ error: "Le message doit contenir entre 1 et 2 000 caractères." }, { status: 400 });
  if (homeworkPattern.test(latest)) return NextResponse.json({ reply: "Je peux t'accompagner dans l'utilisation de SYNORA Academy, mais je ne peux pas faire ton devoir, rédiger ton travail ou répondre à un examen à ta place. Je peux t'aider à retrouver le cours, comprendre comment utiliser le PDF et préparer une question précise pour ton formateur." });

  const apiKey = process.env.SYNORA_AI_API_KEY;
  const model = process.env.SYNORA_AI_MODEL;
  const baseUrl = (process.env.SYNORA_AI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  if (!apiKey || !model) return NextResponse.json({ reply: guideFallback(latest), mode: "guide" });

  const { data } = await auth.getSession();
  if (!data?.user) return NextResponse.json({ error: "Connecte-toi pour utiliser l'assistant conversationnel." }, { status: 401 });

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        max_tokens: 550,
        messages: [{ role: "system", content: systemPrompt }, ...messages]
      }),
      signal: AbortSignal.timeout(25000)
    });
    if (!response.ok) {
      console.error("SYNORA AI provider error:", response.status);
      return NextResponse.json({ reply: guideFallback(latest), mode: "guide" });
    }
    const result = await response.json();
    const reply = result.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) return NextResponse.json({ reply: guideFallback(latest), mode: "guide" });
    return NextResponse.json({ reply: reply.trim(), mode: "ai" });
  } catch (error) {
    console.error("SYNORA AI request failed:", error);
    return NextResponse.json({ reply: guideFallback(latest), mode: "guide" });
  }
}
