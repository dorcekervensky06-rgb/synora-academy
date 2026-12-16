import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { syncStudentProfile } from "@/lib/profile";

export async function POST(request:NextRequest){
  const {data}=await auth.getSession();
  const user=data?.user;
  if(!user) return NextResponse.json({error:"Connectez-vous pour enregistrer votre progression."},{status:401});
  let body:{lessonId?:string};
  try{body=await request.json();}catch{return NextResponse.json({error:"Données invalides."},{status:400});}
  if(!body.lessonId || typeof body.lessonId!=="string") return NextResponse.json({error:"Leçon non valide."},{status:400});
  const profileId=await syncStudentProfile({id:user.id,email:user.email,name:user.name});
  const sql=getDb();
  const rows=await sql`
    INSERT INTO lesson_progress(enrollment_id,lesson_id,completed,completed_at)
    SELECT e.id,l.id,TRUE,NOW()
    FROM lessons l
    JOIN course_modules m ON m.id=l.module_id
    JOIN courses c ON c.id=m.course_id
    JOIN enrollments e ON e.course_id=c.id AND e.student_id=${profileId}
      AND e.status IN ('active','completed')
    WHERE l.id=${body.lessonId} AND l.is_published=TRUE
      AND c.publication_status='published'
    ON CONFLICT(enrollment_id,lesson_id) DO UPDATE
      SET completed=TRUE,completed_at=NOW()
    RETURNING enrollment_id,lesson_id,completed,completed_at
  `;
  if(!rows.length) return NextResponse.json({error:"Leçon introuvable ou vous n’êtes pas inscrit à cette formation."},{status:404});
  return NextResponse.json({progress:rows[0]});
}
