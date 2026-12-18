import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { syncStudentProfile } from "@/lib/profile";
import { getDb } from "@/lib/db";
import { SignOutButton } from "@/components/sign-out-button";
import { CertificatePaymentForm } from "@/components/certificate-payment-form";
import { CertificateRequestForm } from "@/components/certificate-request-form";

export const dynamic = "force-dynamic";

type EnrollmentRow = {
  enrollment_id: string;
  title: string;
  slug: string;
  status: string;
  total_lessons: number;
  completed_lessons: number;
  completed_required_lessons: number;
  certificate_enabled: boolean;
  certificate_fee_gds: number;
  payment_status: string | null;
  payment_reference: string | null;
  certificate_request_status: string | null;
  certificate_request_email: string | null;
  certificate_request_note: string | null;
  required_lessons: number;
  required_assessments: number;
  passed_required_assessments: number;
};

type AttemptRow = { course_title: string; assessment_title: string; score: number; passed: boolean; submitted_at: string; passing_score: number; attempt_number: number };
type ModuleProgressRow = { enrollment_id: string; module_id: string; module_title: string; required_lessons: number; completed_lessons: number };

type CertificateRow = {
  enrollment_id: string;
  certificate_code: string;
  recipient_name: string;
  course_title: string;
  issued_at: string;
  verification_status: string;
};

export default async function StudentPage() {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) redirect("/auth/sign-in");
  const profileId = await syncStudentProfile({ id: user.id, email: user.email, name: user.name });
  const sql = getDb();
  const settingsRows = await sql`SELECT setting_value FROM site_settings WHERE setting_key = 'public_site' LIMIT 1`;
  const publicSettings = (settingsRows[0]?.setting_value || {}) as { natcashNumber?: string; moncashNumber?: string };
  const enrollments = await sql`
    SELECT e.id AS enrollment_id, c.title, c.slug, e.status,
           COUNT(DISTINCT l.id)::int AS total_lessons,
           COUNT(DISTINCT lp.lesson_id) FILTER (WHERE lp.completed)::int AS completed_lessons,
           COUNT(DISTINCT lp.lesson_id) FILTER (WHERE lp.completed AND l.is_required = TRUE)::int AS completed_required_lessons,
           c.certificate_enabled, c.certificate_fee_gds,
           latest_payment.status AS payment_status,
           latest_payment.payment_reference,
           cr.status AS certificate_request_status,
           cr.recipient_email AS certificate_request_email,\n           cr.review_note AS certificate_request_note,
           COUNT(DISTINCT l.id) FILTER (WHERE l.is_required = TRUE)::int AS required_lessons,
           COUNT(DISTINCT a.id) FILTER (WHERE a.is_required = TRUE AND a.is_published = TRUE)::int AS required_assessments,
           COUNT(DISTINCT a.id) FILTER (WHERE a.is_required = TRUE AND a.is_published = TRUE AND EXISTS (
             SELECT 1 FROM assessment_attempts passed_attempt
             WHERE passed_attempt.assessment_id = a.id AND passed_attempt.student_id = e.student_id
               AND passed_attempt.passed = TRUE
               AND passed_attempt.score >= GREATEST(80, COALESCE(a.passing_score, c.passing_score, 80))
           ))::int AS passed_required_assessments
    FROM enrollments e
    JOIN courses c ON c.id = e.course_id
    LEFT JOIN course_modules m ON m.course_id = c.id
    LEFT JOIN lessons l ON l.module_id = m.id AND l.is_published = TRUE
    LEFT JOIN lesson_progress lp ON lp.enrollment_id = e.id AND lp.lesson_id = l.id
    LEFT JOIN assessments a ON a.course_id = c.id AND a.is_published = TRUE
    LEFT JOIN LATERAL (
      SELECT cp.status, cp.payment_reference
      FROM certificate_payments cp
      WHERE cp.enrollment_id = e.id
      ORDER BY cp.created_at DESC
      LIMIT 1
    ) latest_payment ON TRUE
    LEFT JOIN certificate_requests cr ON cr.enrollment_id = e.id
    WHERE e.student_id = ${profileId}
    GROUP BY e.id, c.title, c.slug, e.status, c.certificate_enabled, c.certificate_fee_gds,
             latest_payment.status, latest_payment.payment_reference, cr.status, cr.recipient_email, cr.review_note
    ORDER BY e.enrolled_at DESC
  ` as unknown as EnrollmentRow[];
  const moduleProgress = await sql`
    SELECT e.id AS enrollment_id, m.id AS module_id, m.title AS module_title,
           COUNT(l.id) FILTER (WHERE l.is_required = TRUE)::int AS required_lessons,
           COUNT(lp.lesson_id) FILTER (WHERE l.is_required = TRUE AND lp.completed = TRUE)::int AS completed_lessons
    FROM enrollments e
    JOIN course_modules m ON m.course_id = e.course_id
    LEFT JOIN lessons l ON l.module_id = m.id AND l.is_published = TRUE
    LEFT JOIN lesson_progress lp ON lp.enrollment_id = e.id AND lp.lesson_id = l.id
    WHERE e.student_id = ${profileId}
    GROUP BY e.id, m.id, m.title, m.sort_order
    ORDER BY m.sort_order, m.title
  ` as unknown as ModuleProgressRow[];
  const attempts = await sql`
    SELECT c.title AS course_title, a.title AS assessment_title,
           at.score, at.passed, at.submitted_at,
           ROW_NUMBER() OVER (PARTITION BY at.assessment_id ORDER BY at.submitted_at ASC)::int AS attempt_number,
           GREATEST(80, COALESCE(a.passing_score, c.passing_score, 80)) AS passing_score
    FROM assessment_attempts at
    JOIN assessments a ON a.id = at.assessment_id
    JOIN courses c ON c.id = a.course_id
    WHERE at.student_id = ${profileId}
    ORDER BY at.submitted_at DESC
    LIMIT 100
  ` as unknown as AttemptRow[];
  const roleRows = await sql`
    SELECT BOOL_OR(r.code = 'instructor') AS is_instructor,
           BOOL_OR(r.code IN ('admin', 'super_admin')) AS is_admin
    FROM profile_roles pr
    JOIN roles r ON r.id = pr.role_id
    WHERE pr.profile_id = ${profileId}
  `;
  const canManageAssessments = Boolean(roleRows[0]?.is_instructor || roleRows[0]?.is_admin);
  const certificates = await sql`
    SELECT c.enrollment_id, c.certificate_code, c.recipient_name, c.course_title, c.issued_at, c.verification_status
    FROM certificates c
    JOIN enrollments e ON e.id = c.enrollment_id
    WHERE e.student_id = ${profileId}
    ORDER BY c.issued_at DESC
  ` as unknown as CertificateRow[];

  return <main className="subpage">
    <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></Link><div className="header-actions">{canManageAssessments && <Link className="nav-cta" href={roleRows[0]?.is_admin ? "/admin" : "/instructor"}>{roleRows[0]?.is_admin ? "Administration ↗" : "Espace formateur ↗"}</Link>}<Link className="nav-cta" href="/instructor/apply">Devenir formateur ↗</Link><Link className="nav-cta" href="/profile">Mon profil ↗</Link><Link className="nav-cta" href="/courses">Catalogue ↗</Link><SignOutButton /></div></header>
    <section className="subpage-content">
      <div className="eyebrow">ESPACE APPRENANT</div>
      <h1>Bienvenue, <em>{user.name || "apprenant"}.</em></h1>
      <p className="sublead">Retrouvez vos formations et suivez votre progression pédagogique.</p>
      <div className="dashboard-grid">
        <article><span>FORMATIONS</span><strong>{enrollments.length}</strong><p>Formations auxquelles vous êtes inscrit.</p></article>
        <article><span>LEÇONS TERMINÉES</span><strong>{enrollments.reduce((sum, item) => sum + item.completed_lessons, 0)}</strong><p>Leçons validées dans vos parcours.</p></article>
        <article><span>CERTIFICATS</span><strong>{certificates.length}</strong><p>Certificats enregistrés à votre nom.</p></article>
      </div>
      <div className="admin-course-list"><div className="eyebrow">MES FORMATIONS</div><h2>Mon apprentissage</h2>
        {enrollments.length ? enrollments.map(item => {
          const percent = item.required_lessons ? Math.round((item.completed_required_lessons / item.required_lessons) * 100) : 0;
          const academicDone = item.completed_required_lessons >= item.required_lessons && item.passed_required_assessments >= item.required_assessments;
          const courseModules = moduleProgress.filter(module => module.enrollment_id === item.enrollment_id);
          return <article key={item.enrollment_id}><div><strong>{item.title}</strong><small>{item.completed_required_lessons}/{item.required_lessons} leçons obligatoires · {item.passed_required_assessments}/{item.required_assessments} évaluations validées · {percent}%</small><small>{item.status === "completed" || academicDone ? "Formation terminée" : "Formation en cours"}</small>
            {courseModules.map(module => <small key={module.module_id}>{module.module_title} : {module.completed_lessons}/{module.required_lessons} leçons obligatoires</small>)}
          </div><Link className="small-action" href={`/courses/${item.slug}`}>Continuer</Link></article>;
        }) : <div className="empty-state"><h2>Vous n’êtes inscrit à aucune formation.</h2><p>Parcourez le catalogue et choisissez votre premier parcours d’apprentissage.</p><Link className="primary-btn" href="/courses">Explorer le catalogue <span>→</span></Link></div>}
      </div>
      <div className="admin-course-list"><div className="eyebrow">SUIVI ACADÉMIQUE</div><h2>Résultats des évaluations</h2>
        {attempts.length ? attempts.map((attempt,index) => <article key={attempt.assessment_title + attempt.submitted_at + index}>
          <div><strong>{attempt.assessment_title}</strong><small>{attempt.course_title} · Tentative n° {attempt.attempt_number} · {new Date(attempt.submitted_at).toLocaleDateString("fr-FR")} · Seuil : {attempt.passing_score}%</small></div>
          <span className="status-pill">{Number(attempt.score).toLocaleString("fr-FR")}% · {attempt.passed ? "Réussi" : "À reprendre"}</span>
        </article>) : <p>Vos résultats apparaîtront ici après vos premières évaluations.</p>}
      </div>
      <div className="admin-course-list"><div className="eyebrow">PAIEMENT DES CERTIFICATS</div><h2>Mes demandes de certificat</h2>
        {enrollments.filter(item => item.status === "completed" && item.certificate_enabled).length
          ? enrollments.filter(item => item.status === "completed" && item.certificate_enabled).map(item => <CertificatePaymentForm key={item.enrollment_id} enrollmentId={item.enrollment_id} courseTitle={item.title} fee={item.certificate_fee_gds} paymentStatus={item.payment_status} paymentReference={item.payment_reference} natcashNumber={publicSettings.natcashNumber} moncashNumber={publicSettings.moncashNumber} />)
          : <p>Les demandes de paiement apparaîtront ici lorsque votre formation sera terminée et admissible au certificat.</p>}
        {enrollments.filter(item => item.status === "completed" && item.certificate_enabled && item.payment_status === "verified" && !certificates.some(certificate => certificate.enrollment_id === item.enrollment_id)).map(item =>
          <article key={item.enrollment_id + "-request"} className="module-editor-card">
            <strong>{item.title}</strong>
            <CertificateRequestForm enrollmentId={item.enrollment_id} accountEmail={user.email || ""} requestStatus={item.certificate_request_status} requestEmail={item.certificate_request_email} reviewNote={item.certificate_request_note} />
          </article>
        )}
      </div>
      <div className="admin-course-list"><div className="eyebrow">MES CERTIFICATS</div><h2>Certificats obtenus</h2>
        {certificates.length ? certificates.map(certificate => <article key={certificate.certificate_code}><div><strong>{certificate.course_title}</strong><small>{certificate.recipient_name} · {new Date(certificate.issued_at).toLocaleDateString("fr-FR")} · {certificate.verification_status === "valid" ? "Valide" : "Révoqué"}</small></div><Link className="small-action" href={`/certificates/${certificate.certificate_code}`}>Vérifier</Link></article>) : <p>Aucun certificat n’est encore associé à votre compte.</p>}
      </div>
      <div className="notice">Connecté avec {user.email}. Les certificats affichés proviennent des enregistrements officiels de la base de données SYNORA Academy.</div>
    </section>
  </main>;
}
