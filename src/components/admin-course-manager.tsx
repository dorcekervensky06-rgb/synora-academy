"use client";

import { FormEvent, useState } from "react";

type Category = { id: string; name: string };
type Course = { id: string; title: string; publication_status: string; slug: string; passing_score?: number; certificate_fee_gds?: number };

export function AdminCourseManager({ categories, initialCourses }: { categories: Category[]; initialCourses: Course[] }) {
  const [courses, setCourses] = useState(initialCourses);
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "");
  const [language, setLanguage] = useState("fr");
  const [level, setLevel] = useState("beginner");
  const [passingScore, setPassingScore] = useState("80");
  const [certificateFeeGds, setCertificateFeeGds] = useState("250");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function createCourse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, summary, categoryId, language, level, passingScore: Number(passingScore), certificateFeeGds: Number(certificateFeeGds) }),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error || "La création du cours a échoué.");
      } else {
        setCourses(current => [data.course, ...current]);
        setTitle("");
        setSummary("");
        setMessage("Cours créé en brouillon. Il n’est pas encore visible publiquement.");
      }
    } catch {
      setMessage("Impossible de joindre le serveur.");
    } finally {
      setBusy(false);
    }
  }

  async function changeStatus(course: Course) {
    const nextStatus = course.publication_status === "published" ? "draft" : "published";
    setMessage("");
    try {
      const response = await fetch("/api/admin/courses", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: course.id, status: nextStatus }),
      });
      const data = await response.json();
      if (!response.ok) setMessage(data.error || "Impossible de modifier le statut.");
      else setCourses(current => current.map(item => item.id === course.id ? { ...item, publication_status: data.course.publication_status } : item));
    } catch {
      setMessage("Impossible de joindre le serveur.");
    }
  }

  return <div className="admin-manager">
    <section className="admin-editor">
      <div className="eyebrow">GESTION DU CATALOGUE</div>
      <h2>Créer une formation</h2>
      <form onSubmit={createCourse} className="course-form">
        <label>Titre du cours<input required maxLength={180} value={title} onChange={e=>setTitle(e.target.value)} placeholder="Ex. Initiation à KoboToolbox" /></label>
        <label>Catégorie<select required value={categoryId} onChange={e=>setCategoryId(e.target.value)}>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label>Résumé<textarea value={summary} onChange={e=>setSummary(e.target.value)} rows={3} placeholder="Présentez brièvement les objectifs du cours." /></label>
        <div className="form-pair"><label>Langue<select value={language} onChange={e=>setLanguage(e.target.value)}><option value="fr">Français</option><option value="ht">Kreyòl</option><option value="en">English</option><option value="es">Español</option></select></label><label>Niveau<select value={level} onChange={e=>setLevel(e.target.value)}><option value="beginner">Débutant</option><option value="intermediate">Intermédiaire</option><option value="advanced">Avancé</option><option value="all_levels">Tous niveaux</option></select></label></div>
        <div className="form-pair"><label>Note minimale (%)<input type="number" min="0" max="100" required value={passingScore} onChange={e=>setPassingScore(e.target.value)} /></label><label>Certificat (GDS)<input type="number" min="0" step="1" required value={certificateFeeGds} onChange={e=>setCertificateFeeGds(e.target.value)} /></label></div>
        {message && <p className="auth-message" role="status">{message}</p>}
        <button className="primary-btn auth-submit" disabled={busy || !categories.length}>{busy ? "Création…" : "Créer le cours"} <span>→</span></button>
      </form>
    </section>
    <section className="admin-course-list"><div className="eyebrow">COURS ENREGISTRÉS</div><h2>Catalogue interne</h2>{courses.length ? courses.map(course=><article key={course.id}><div><strong>{course.title}</strong><small>{course.slug} · {course.passing_score ?? 80}% · {course.certificate_fee_gds ?? 250} GDS</small></div><div className="course-actions"><span className="status-pill">{course.publication_status === "published" ? "Publié" : "Brouillon"}</span><button type="button" className="small-action" onClick={()=>changeStatus(course)}>{course.publication_status === "published" ? "Dépublier" : "Publier"}</button></div></article>) : <p>Aucun cours enregistré pour le moment.</p>}</section>
  </div>;
}
