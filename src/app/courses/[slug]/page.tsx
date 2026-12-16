import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { EnrollButton } from "@/components/enroll-button";

export const dynamic = "force-dynamic";

type Course = { id:string; slug:string; title:string; summary:string|null; description:string|null; language:string; level:string; estimated_hours:number|null; passing_score:number; certificate_fee_gds:number };
type Module = { id:string; title:string; description:string|null; lessons:{id:string;title:string;content_type:string;duration_minutes:number|null}[] };

export default async function CourseDetailPage({ params }: { params: Promise<{slug:string}> }) {
  const { slug } = await params;
  const sql = getDb();
  const rows = await sql`
    SELECT id,slug,title,summary,description,language,level,estimated_hours,passing_score,certificate_fee_gds
    FROM courses WHERE slug = ${slug} AND publication_status = 'published' LIMIT 1
  ` as unknown as Course[];
  const course = rows[0];
  if (!course) notFound();
  const rawModules = await sql`
    SELECT m.id,m.title,m.description,l.id AS lesson_id,l.title AS lesson_title,
           l.content_type,l.duration_minutes,l.sort_order AS lesson_order
    FROM course_modules m
    LEFT JOIN lessons l ON l.module_id=m.id AND l.is_published=TRUE
    WHERE m.course_id=${course.id}
    ORDER BY m.sort_order,m.title,l.sort_order
  ` as unknown as {id:string;title:string;description:string|null;lesson_id:string|null;lesson_title:string|null;content_type:string|null;duration_minutes:number|null}[];
  const modules:Module[]=[];
  for(const row of rawModules){
    let currentModule=modules.find(item=>item.id===row.id);
    if(!currentModule){currentModule={id:row.id,title:row.title,description:row.description,lessons:[]};modules.push(currentModule);}
    if(row.lesson_id && row.lesson_title) currentModule.lessons.push({id:row.lesson_id,title:row.lesson_title,content_type:row.content_type || "text",duration_minutes:row.duration_minutes});
  }
  const session=await auth.getSession();
  const user=session.data?.user;
  return <main className="subpage">
    <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></Link><Link className="nav-cta" href="/courses">Catalogue ↗</Link></header>
    <section className="subpage-content">
      <div className="eyebrow">FORMATION SYNORA ACADEMY</div>
      <h1>{course.title}</h1>
      <p className="sublead">{course.summary || course.description || "Découvrez le programme de cette formation."}</p>
      <div className="course-meta"><span>{course.language.toUpperCase()}</span><span>{course.level === "beginner" ? "Débutant" : course.level === "intermediate" ? "Intermédiaire" : course.level === "advanced" ? "Avancé" : "Tous niveaux"}</span>{course.estimated_hours ? <span>{course.estimated_hours} heures</span> : null}<span>Note minimale : {course.passing_score}%</span><span>Certificat : {course.certificate_fee_gds} GDS</span></div>
      {user ? <EnrollButton courseId={course.id}/> : <Link className="primary-btn" href="/auth/sign-in">Connectez-vous pour vous inscrire <span>→</span></Link>}
      <div className="admin-course-list"><div className="eyebrow">PROGRAMME</div><h2>Modules et leçons</h2>
        {modules.length ? modules.map((module,index)=><article className="module-editor-card" key={module.id}><div className="module-editor-heading"><div><strong>{index+1}. {module.title}</strong><small>{module.description || ""}</small></div><span className="status-pill">{module.lessons.length} leçon(s)</span></div>{module.lessons.map(lesson=><Link className="lesson-row" key={lesson.id} href={`/learn/${course.slug}/${lesson.id}`}><span>{lesson.title}</span><small>{lesson.content_type}{lesson.duration_minutes ? ` · ${lesson.duration_minutes} min` : ""} →</small></Link>)}</article>) : <p>Le programme détaillé sera publié prochainement.</p>}
      </div>
    </section>
  </main>;
}
