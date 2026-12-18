import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { syncStudentProfile } from "@/lib/profile";

async function currentProfile() {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) return null;
  const id = await syncStudentProfile({ id: user.id, email: user.email, name: user.name });
  return { id };
}

type QuestionRow = { id:string; question_text:string; page_number:number|null; status:string; created_at:string; student_name:string; student_id:string };
type ReplyRow = { id:string; question_id:string; reply_text:string; created_at:string; author_name:string; is_formateur:boolean };

async function lessonAccess(lessonId: string, profileId: string) {
  const sql = getDb();
  const rows = await sql`
    SELECT l.id, l.content_type, c.id AS course_id, c.instructor_id,
           EXISTS (SELECT 1 FROM enrollments e WHERE e.course_id=c.id AND e.student_id=${profileId} AND e.status IN ('active','completed')) AS enrolled,
           EXISTS (SELECT 1 FROM profile_roles pr JOIN roles r ON r.id=pr.role_id WHERE pr.profile_id=${profileId} AND r.code IN ('admin','super_admin')) AS is_admin
    FROM lessons l
    JOIN course_modules m ON m.id=l.module_id
    JOIN courses c ON c.id=m.course_id
    WHERE l.id=${lessonId} AND l.is_published=TRUE AND l.content_type='document'
    LIMIT 1
  `;
  if (!rows.length) return null;
  const row = rows[0] as {id:string;content_type:string;course_id:string;instructor_id:string|null;enrolled:boolean;is_admin:boolean};
  const isInstructor = row.instructor_id === profileId;
  if (!row.enrolled && !isInstructor && !row.is_admin) return null;
  return { ...row, canReply: isInstructor || row.is_admin, canAsk: row.enrolled };
}

export async function GET(_request: NextRequest, { params }: { params: Promise<{ lessonId: string }> }) {
  const profile = await currentProfile();
  if (!profile) return NextResponse.json({ error: "Connectez-vous pour accéder aux échanges." }, { status: 401 });
  const { lessonId } = await params;
  const access = await lessonAccess(lessonId, profile.id);
  if (!access) return NextResponse.json({ error: "Document introuvable ou accès non autorisé." }, { status: 404 });
  const sql = getDb();
  const questions = await sql`
    SELECT q.id, q.question_text, q.page_number, q.status, q.created_at,
           p.full_name AS student_name, q.student_id
    FROM book_questions q
    JOIN profiles p ON p.id=q.student_id
    WHERE q.lesson_id=${lessonId}
    ORDER BY q.created_at DESC
  ` as unknown as QuestionRow[];
  const replies = questions.length ? await sql`
    SELECT r.id, r.question_id, r.reply_text, r.created_at,
           p.full_name AS author_name,
           EXISTS (SELECT 1 FROM profile_roles pr JOIN roles role ON role.id=pr.role_id
                   WHERE pr.profile_id=r.author_id AND role.code IN ('instructor','admin','super_admin')) AS is_formateur
    FROM book_question_replies r
    JOIN profiles p ON p.id=r.author_id
    JOIN book_questions q ON q.id=r.question_id
    WHERE q.lesson_id=${lessonId}
    ORDER BY r.created_at ASC
  ` as unknown as ReplyRow[] : [];
  return NextResponse.json({
    questions: questions.map(q=>({...q, replies: replies.filter(r=>r.question_id===q.id)})),
    canAsk: access.canAsk,
    canReply: access.canReply,
    currentProfileId: profile.id
  });
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ lessonId: string }> }) {
  const profile = await currentProfile();
  if (!profile) return NextResponse.json({ error: "Connectez-vous pour poser une question." }, { status: 401 });
  const { lessonId } = await params;
  const access = await lessonAccess(lessonId, profile.id);
  if (!access || !access.canAsk) return NextResponse.json({ error: "Vous devez être inscrit à cette formation pour poser une question." }, { status: 403 });
  let body: { question?: string; pageNumber?: number | null };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Données invalides." }, { status: 400 }); }
  const question = body.question?.trim();
  const pageNumber = body.pageNumber == null ? null : Number(body.pageNumber);
  if (!question || question.length < 10 || question.length > 3000) return NextResponse.json({ error: "La question doit contenir entre 10 et 3 000 caractères." }, { status: 400 });
  if (pageNumber !== null && (!Number.isInteger(pageNumber) || pageNumber < 1 || pageNumber > 10000)) return NextResponse.json({ error: "Numéro de page invalide." }, { status: 400 });
  const sql = getDb();
  const rows = await sql`
    INSERT INTO book_questions (lesson_id, student_id, question_text, page_number)
    VALUES (${lessonId}, ${profile.id}, ${question}, ${pageNumber})
    RETURNING id, question_text, page_number, status, created_at
  `;
  return NextResponse.json({ question: rows[0] }, { status: 201 });
}
