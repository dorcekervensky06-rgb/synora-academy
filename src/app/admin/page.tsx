import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { getDb } from "@/lib/db";
import { AdminCourseManager } from "@/components/admin-course-manager";
import { AdminContentManager } from "@/components/admin-content-manager";
import { AdminAssessmentManager } from "@/components/admin-assessment-manager";
import { AdminInstructorManager } from "@/components/admin-instructor-manager";
import { AdminInstructorApplications } from "@/components/admin-instructor-applications";
import { AdminSiteSettings } from "@/components/admin-site-settings";
import { AdminCertificatePayments } from "@/components/admin-certificate-payments";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await requireAdmin();
  const sql = getDb();
  const [categories, courses, rawModules, lessons, assessments, instructorAssignments, instructorApplications, siteSettingRows] = await Promise.all([
    sql`SELECT id, name FROM categories WHERE is_active = TRUE ORDER BY sort_order, name`,
    sql`SELECT id, title, slug, publication_status, passing_score, certificate_fee_gds FROM courses ORDER BY created_at DESC LIMIT 100`,
    sql`SELECT id, course_id, title, description, sort_order FROM course_modules ORDER BY course_id, sort_order`,
    sql`SELECT id, module_id, title, content_type, content_url, body, duration_minutes, is_required, is_published, sort_order FROM lessons ORDER BY module_id, sort_order`,
    sql`SELECT id, course_id, title, assessment_type, passing_score, is_required, is_published FROM assessments ORDER BY title`,
    sql`SELECT p.email, c.title AS course_title FROM courses c JOIN profiles p ON p.id = c.instructor_id ORDER BY p.email, c.title`,
    sql`SELECT a.id, a.professional_title, a.expertise, a.qualifications, a.experience, a.motivation, a.status, a.submitted_at, a.review_note, p.full_name, p.email FROM instructor_applications a JOIN profiles p ON p.id = a.profile_id ORDER BY a.submitted_at DESC LIMIT 100`,
    sql`SELECT setting_value FROM site_settings WHERE setting_key = 'public_site' LIMIT 1`,
  ]);

  const siteSettings = { contactEmail: "", phone: "", address: "", aboutTitle: "Qui sommes-nous ?", aboutBody: "", privacyBody: "", facebook: "", instagram: "", tiktok: "", linkedin: "", natcashNumber: "", moncashNumber: "", ...(siteSettingRows[0]?.setting_value as Record<string, string> | undefined) };

  const modules = rawModules.map(module => ({
    ...module,
    lessons: lessons.filter(lesson => lesson.module_id === module.id),
  }));

  return <main className="subpage">
    <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></Link><div className="header-actions"><Link className="nav-cta" href="/">Site public ↗</Link></div></header>
    <section className="subpage-content">
      <div className="eyebrow">ADMINISTRATION SÉCURISÉE</div>
      <h1>Piloter SYNORA <em>Academy.</em></h1>
      <p className="sublead">Connecté en tant que {user.email}. Gérez les formations et leur structure pédagogique.</p>
      <div className="admin-grid">
        <article><span>01</span><h2>Catalogue</h2><p>Créer et organiser les cours et catégories.</p></article>
        <article><span>02</span><h2>Contenus</h2><p>Structurer les formations en modules et leçons.</p></article>
        <article><span>03</span><h2>Apprenants</h2><p>Les profils étudiants sont synchronisés après connexion.</p></article>
      </div>
      <div className="notice"><Link href="/admin/certificate-payments">Examiner les paiements des certificats ↗</Link><br /><Link href="/admin/certificates">Gérer les certificats et les vérifications ↗</Link></div>
      <AdminCertificatePayments />
      <AdminSiteSettings initialSettings={siteSettings} />
      <AdminCourseManager categories={categories as {id:string;name:string}[]} initialCourses={courses as {id:string;title:string;slug:string;publication_status:string;passing_score:number;certificate_fee_gds:number}[]} />
      <AdminInstructorApplications initialApplications={instructorApplications as {id:string;full_name:string;email:string;professional_title:string;expertise:string;qualifications:string;experience:string;motivation:string;status:"pending"|"approved"|"rejected";submitted_at:string;review_note:string|null}[]} />
      <AdminInstructorManager
        courses={courses.map(course => ({ id: course.id as string, title: course.title as string }))}
        initialAssignments={instructorAssignments as {email:string;course_title:string}[]}
      />
      <AdminContentManager
        courses={courses.map(course => ({ id: course.id as string, title: course.title as string }))}
        initialModules={modules as {id:string;course_id:string;title:string;description:string|null;lessons:{id:string;module_id:string;title:string;content_type:string;content_url:string|null;body:string|null;duration_minutes:number|null;is_published:boolean}[]}[]}
      />
      <AdminAssessmentManager
        courses={courses.map(course => ({ id: course.id as string, title: course.title as string }))}
        initialAssessments={assessments as {id:string;course_id:string;title:string;assessment_type:string;passing_score:number|null;is_required:boolean;is_published:boolean}[]}
      />
      <div className="notice">Accès réservé aux rôles admin et super_admin. Les nouveaux cours et leçons sont créés en brouillon. Les cours partenaires exigent une autorisation écrite de diffusion.</div>
    </section>
  </main>;
}
