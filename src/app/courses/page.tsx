import Link from "next/link";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function CoursesPage() {
  let categories: {id:string;name:string;slug:string}[] = [];
  let courses: {id:string;title:string;summary:string|null;slug:string;language:string;level:string;category_name:string|null;estimated_hours:number|null}[] = [];
  try {
    const sql = getDb();
    [categories, courses] = await Promise.all([
      sql`SELECT id, name, slug FROM categories WHERE is_active = TRUE ORDER BY sort_order, name` as Promise<{id:string;name:string;slug:string}[]>,
      sql`SELECT c.id,c.title,c.summary,c.slug,c.language,c.level,c.estimated_hours,cat.name AS category_name
          FROM courses c LEFT JOIN categories cat ON cat.id=c.category_id
          WHERE c.publication_status='published'
          ORDER BY c.published_at DESC NULLS LAST,c.created_at DESC` as Promise<{id:string;title:string;summary:string|null;slug:string;language:string;level:string;category_name:string|null;estimated_hours:number|null}[]>,
    ]);
  } catch {
    // The public catalogue remains available while deployment environment variables are being configured.
  }

  return <main className="subpage">
    <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></Link><Link className="nav-cta" href="/auth/sign-in">Connexion ↗</Link></header>
    <section className="subpage-content">
      <div className="eyebrow">CATALOGUE ACADÉMIQUE</div>
      <h1>Explorez nos <em>formations.</em></h1>
      <p className="sublead">Découvrez nos parcours de formation. Les cours partenaires sont publiés uniquement lorsque les droits de diffusion sont confirmés.</p>
      <div className="filter-row">{categories.map(category=><span className="filter-chip" key={category.id}>{category.name}</span>)}</div>
      {courses.length ? <div className="public-course-grid">{courses.map(course=><article className="public-course-card" key={course.id}><span>{course.category_name || "Formation SYNORA"}</span><h2>{course.title}</h2><p>{course.summary || "Description détaillée à venir."}</p><div className="course-meta"><span>{course.level === "beginner" ? "Débutant" : course.level === "intermediate" ? "Intermédiaire" : course.level === "advanced" ? "Avancé" : "Tous niveaux"}</span><span>{course.language.toUpperCase()}</span>{course.estimated_hours ? <span>{course.estimated_hours} h</span> : null}</div></article>)}</div> : <div className="empty-state"><div className="empty-icon">✳</div><h2>Le catalogue se prépare.</h2><p>Les premières formations apparaîtront ici dès qu’elles auront été créées et publiées par l’équipe pédagogique.</p><Link className="primary-btn" href="/">Retour à l’accueil <span>→</span></Link></div>}
    </section>
  </main>;
}
