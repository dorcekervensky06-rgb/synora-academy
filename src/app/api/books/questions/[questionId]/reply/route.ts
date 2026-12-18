import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { syncStudentProfile } from "@/lib/profile";

export async function POST(request: NextRequest, { params }: { params: Promise<{ questionId: string }> }) {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) return NextResponse.json({ error: "Connectez-vous pour répondre." }, { status: 401 });
  const profileId = await syncStudentProfile({ id: user.id, email: user.email, name: user.name });
  const { questionId } = await params;
  let body: { reply?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Données invalides." }, { status: 400 }); }
  const replyText = body.reply?.trim();
  if (!replyText || replyText.length < 2 || replyText.length > 3000) return NextResponse.json({ error: "La réponse doit contenir entre 2 et 3 000 caractères." }, { status: 400 });
  const sql = getDb();
  const access = await sql`
    SELECT q.id, c.instructor_id,
      EXISTS (SELECT 1 FROM profile_roles pr JOIN roles r ON r.id=pr.role_id
              WHERE pr.profile_id=${profileId} AND r.code IN ('admin','super_admin')) AS is_admin
    FROM book_questions q
    JOIN lessons l ON l.id=q.lesson_id
    JOIN course_modules m ON m.id=l.module_id
    JOIN courses c ON c.id=m.course_id
    WHERE q.id=${questionId} AND q.status <> 'closed'
    LIMIT 1
  `;
  if (!access.length || (access[0].instructor_id !== profileId && !access[0].is_admin)) {
    return NextResponse.json({ error: "Seul le formateur responsable ou l’administration peut répondre à cette question." }, { status: 403 });
  }
  const rows = await sql`
    INSERT INTO book_question_replies (question_id, author_id, reply_text)
    VALUES (${questionId}, ${profileId}, ${replyText})
    RETURNING id, question_id, reply_text, created_at
  `;
  await sql`UPDATE book_questions SET status='answered', updated_at=NOW() WHERE id=${questionId}`;
  return NextResponse.json({ reply: rows[0] }, { status: 201 });
}
