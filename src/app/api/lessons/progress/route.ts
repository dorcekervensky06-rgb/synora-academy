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
      AND NOT EXISTS (
        SELECT 1 FROM enrollments previous
        JOIN courses previous_course ON previous_course.id = previous.course_id
        WHERE previous.student_id = e.student_id AND previous.status = 'active'
          AND previous.enrolled_at < e.enrolled_at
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
    ON CONFLICT(enrollment_id,lesson_id) DO UPDATE
      SET completed=TRUE,completed_at=NOW()
    RETURNING enrollment_id,lesson_id,completed,completed_at
  `;
  if(!rows.length) return NextResponse.json({error:"Leçon introuvable ou vous n’êtes pas inscrit à cette formation."},{status:404});
  await sql`
    UPDATE enrollments e
    SET status = 'completed', completed_at = COALESCE(e.completed_at, NOW())
    WHERE e.id = ${rows[0].enrollment_id} AND e.status = 'active'
      AND NOT EXISTS (
        SELECT 1 FROM lessons required_lesson
        JOIN course_modules required_module ON required_module.id = required_lesson.module_id
        LEFT JOIN lesson_progress progress ON progress.enrollment_id = e.id
          AND progress.lesson_id = required_lesson.id AND progress.completed = TRUE
        WHERE required_module.course_id = e.course_id
          AND required_lesson.is_published = TRUE AND required_lesson.is_required = TRUE
          AND progress.lesson_id IS NULL
      )
      AND NOT EXISTS (
        SELECT 1 FROM assessments required_assessment
        JOIN courses c ON c.id = required_assessment.course_id
        WHERE required_assessment.course_id = e.course_id
          AND required_assessment.is_published = TRUE AND required_assessment.is_required = TRUE
          AND NOT EXISTS (
            SELECT 1 FROM assessment_attempts attempt
            WHERE attempt.assessment_id = required_assessment.id
              AND attempt.student_id = e.student_id AND attempt.passed = TRUE
              AND attempt.score >= GREATEST(80, COALESCE(required_assessment.passing_score, c.passing_score, 80))
          )
      )
  `;
  return NextResponse.json({progress:rows[0]});
}
