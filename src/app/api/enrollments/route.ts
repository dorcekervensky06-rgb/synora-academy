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
      AND NOT EXISTS (
        SELECT 1 FROM enrollments previous
        JOIN courses previous_course ON previous_course.id = previous.course_id
        WHERE previous.student_id = ${profileId} AND previous.status = 'active'
          AND (
            EXISTS (
              SELECT 1 FROM lessons required_lesson
              JOIN course_modules required_module ON required_module.id = required_lesson.module_id
              LEFT JOIN lesson_progress progress ON progress.enrollment_id = previous.id
                AND progress.lesson_id = required_lesson.id AND progress.completed = TRUE
              WHERE required_module.course_id = previous.course_id
                AND required_lesson.is_published = TRUE AND required_lesson.is_required = TRUE
                AND progress.lesson_id IS NULL
            )
            OR EXISTS (
              SELECT 1 FROM assessments required_assessment
              WHERE required_assessment.course_id = previous.course_id
                AND required_assessment.is_published = TRUE AND required_assessment.is_required = TRUE
                AND NOT EXISTS (
                  SELECT 1 FROM assessment_attempts attempt
                  WHERE attempt.assessment_id = required_assessment.id
                    AND attempt.student_id = previous.student_id AND attempt.passed = TRUE
                    AND attempt.score >= GREATEST(80, COALESCE(required_assessment.passing_score, previous_course.passing_score, 80))
                )
            )
          )
      )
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
