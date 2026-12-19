import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { syncStudentProfile } from "@/lib/profile";

export async function POST(_request: Request, { params }: { params: Promise<{ assessmentId: string }> }) {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) return new NextResponse(null, { status: 204 });
  const { assessmentId } = await params;
  const profileId = await syncStudentProfile({ id: user.id, email: user.email, name: user.name });
  const sql = getDb();
  await sql`
    UPDATE assessment_attempt_sessions
    SET status = 'forfeited', forfeited_at = NOW()
    WHERE assessment_id = ${assessmentId}
      AND student_id = ${profileId}
      AND status = 'in_progress'
  `;
  return new NextResponse(null, { status: 204 });
}
