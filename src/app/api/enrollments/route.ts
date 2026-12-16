import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { syncStudentProfile } from "@/lib/profile";

export async function POST(request:NextRequest){
  const {data}=await auth.getSession();
  const user=data?.user;
  if(!user) return NextResponse.json({error:"Connectez-vous pour vous inscrire."},{status:401});
  let body:{courseId?:string};
  try{body=await request.json();}catch{return NextResponse.json({error:"Données invalides."},{status:400});}
  if(!body.courseId || typeof body.courseId!=="string") return NextResponse.json({error:"Formation non valide."},{status:400});
  const profileId=await syncStudentProfile({id:user.id,email:user.email,name:user.name});
  const sql=getDb();
  const inserted=await sql`
    INSERT INTO enrollments(student_id,course_id,status)
    SELECT ${profileId},c.id,'active'
    FROM courses c
    WHERE c.id=${body.courseId} AND c.publication_status='published'
    ON CONFLICT(student_id,course_id) DO UPDATE
      SET status='active'
      WHERE enrollments.status='cancelled'
    RETURNING id,status
  `;
  if(inserted.length) return NextResponse.json({enrollment:inserted[0]},{status:201});
  const existing=await sql`
    SELECT e.id,e.status FROM enrollments e
    JOIN courses c ON c.id=e.course_id
    WHERE e.student_id=${profileId} AND e.course_id=${body.courseId}
      AND c.publication_status='published' LIMIT 1
  `;
  if(existing.length) return NextResponse.json({enrollment:existing[0],alreadyEnrolled:true});
  return NextResponse.json({error:"Cette formation n’est pas disponible."},{status:404});
}
