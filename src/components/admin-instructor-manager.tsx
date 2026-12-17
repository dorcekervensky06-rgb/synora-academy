"use client";

import { FormEvent, useState } from "react";

type Course = { id: string; title: string };
type Assignment = { email: string; course_title: string };

export function AdminInstructorManager({ courses, initialAssignments }: {
  courses: Course[]; initialAssignments: Assignment[];
}) {
  const [email, setEmail] = useState("");
  const [courseId, setCourseId] = useState(courses[0]?.id || "");
  const [assignments, setAssignments] = useState(initialAssignments);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function assign(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/admin/instructors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, courseId }),
      });
      const data = await response.json();
      if (!response.ok) { setMessage(data.error || "Attribution impossible."); return; }
      setAssignments(current => [...current.filter(item => !(item.email === data.assignment.email && item.course_title === data.assignment.course_title)), data.assignment]);
      setEmail("");
      setMessage("Rôle formateur attribué et formation assignée.");
    } catch {
      setMessage("Impossible de joindre le serveur.");
    } finally { setBusy(false); }
  }

  return <section className="admin-content-manager">
    <div className="admin-editor">
      <div className="eyebrow">ÉQUIPE PÉDAGOGIQUE</div>
      <h2>Donner accès à un formateur</h2>
      <p className="sublead">Le formateur doit d’abord créer son compte SYNORA Academy. Saisissez ensuite son adresse e-mail et attribuez-lui une formation.</p>
      {courses.length ? <form className="course-form" onSubmit={assign}>
        <label>E-mail du compte formateur<input type="email" required value={email} onChange={event => setEmail(event.target.value)} placeholder="formateur@institution.ht" /></label>
        <label>Formation à gérer<select required value={courseId} onChange={event => setCourseId(event.target.value)}>{courses.map(course => <option key={course.id} value={course.id}>{course.title}</option>)}</select></label>
        <button className="primary-btn auth-submit" disabled={busy}>{busy ? "Attribution…" : "Attribuer l’accès formateur"} <span>→</span></button>
        {message && <p className="auth-message" role="status">{message}</p>}
      </form> : <p>Créez d’abord une formation dans le catalogue.</p>}
    </div>
    <div className="admin-course-list">
      <div className="eyebrow">AFFECTATIONS ACTUELLES</div>
      <h2>Formateurs et formations</h2>
      {assignments.length ? assignments.map((item, index) => <article key={item.email + item.course_title + index}>
        <div><strong>{item.course_title}</strong><small>{item.email}</small></div><span className="status-pill">Formateur</span>
      </article>) : <p>Aucun formateur n’est encore affecté.</p>}
    </div>
  </section>;
}
