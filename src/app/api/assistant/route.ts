import { NextRequest, NextResponse } from "next/server";
import {
  getSynoraGuideAnswer,
  SYNORA_AI_KNOWLEDGE_TOPIC_COUNT,
  SYNORA_AI_QUESTION_VARIANT_COUNT,
} from "@/lib/synora-ai-knowledge";

export const runtime = "nodejs";

type ChatMessage = { role: "user" | "assistant"; content: string };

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

  const answer = getSynoraGuideAnswer(latest);
  return NextResponse.json({
    reply: answer.reply,
    mode: "guide",
    topic: answer.topic,
    category: answer.category,
    knowledgeTopics: SYNORA_AI_KNOWLEDGE_TOPIC_COUNT,
    questionVariants: SYNORA_AI_QUESTION_VARIANT_COUNT,
  });
}
