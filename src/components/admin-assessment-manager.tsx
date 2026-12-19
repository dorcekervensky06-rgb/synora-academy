"use client";

import { FormEvent, useState } from "react";
import { AssessmentQuestionEditor } from "@/components/assessment-question-editor";

type Course = { id: string; title: string };
type Assessment = {
  id: string;
  course_id: string;
  title: string;
  assessment_type: string;
  passing_score: number | null;
  is_required: boolean;
  is_published: boolean;
};

export function AdminAssessmentManager({
  courses,
  initialAssessments,
}: {
  courses: Course[];
  initialAssessments: Assessment[];
}) {
  const [items, setItems] = useState(initialAssessments);
  const [courseId, setCourseId] = useState(courses[0]?.id || "");
  const [title, setTitle] = useState("");
  const [type, setType] = useState("quiz");
  const [passingScore, setPassingScore] = useState("80");
  const [required, setRequired] = useState(true);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function createAssessment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          title,
          assessmentType: type,
          passingScore: Number(passingScore),
          isRequired: required,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error || "Impossible de créer l’évaluation.");
      } else {
        setItems(current => [...current, data.assessment]);
        setTitle("");
        setMessage("Évaluation créée en brouillon.");
      }
    } catch {
      setMessage("Impossible de joindre le serveur.");
    } finally {
      setBusy(false);
    }
  }

  async function togglePublication(item: Assessment) {
    setMessage("");
    try {
      const response = await fetch("/api/admin/assessments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assessmentId: item.id, isPublished: !item.is_published }),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error || "Modification impossible.");
      } else {
        setItems(current => current.map(row => row.id === item.id ? data.assessment : row));
        setMessage(data.assessment.is_published ? "Évaluation publiée." : "Évaluation dépubliée.");
      }
    } catch {
      setMessage("Impossible de joindre le serveur.");
    }
  }

  return (
    <section className="admin-content-manager">
      <div className="admin-editor">
        <div className="eyebrow">ÉVALUATION ET CERTIFICATION</div>
        <h2>Créer une évaluation</h2>
        {courses.length ? (
          <form className="course-form" onSubmit={createAssessment}>
            <label>Formation
              <select value={courseId} onChange={event => setCourseId(event.target.value)}>
                {courses.map(course => <option key={course.id} value={course.id}>{course.title}</option>)}
              </select>
            </label>
            <label>Titre
              <input required maxLength={180} value={title} onChange={event => setTitle(event.target.value)} placeholder="Ex. Évaluation finale" />
            </label>
            <label>Type
              <select value={type} onChange={event => setType(event.target.value)}>
                <option value="quiz">Quiz</option>
                <option value="assignment">Travail pratique</option>
                <option value="final">Examen final</option>
              </select>
            </label>
            <label>Note minimale de réussite (0–100)
              <input required type="number" min="0" max="100" step="1" value={passingScore} onChange={event => setPassingScore(event.target.value)} />
            </label>
            <label className="checkbox-label">
              <input type="checkbox" checked={required} onChange={event => setRequired(event.target.checked)} />
              Évaluation obligatoire pour obtenir le certificat
            </label>
            <button className="primary-btn auth-submit" disabled={busy}>Créer l’évaluation <span>→</span></button>
          </form>
        ) : <p>Créez d’abord une formation dans le catalogue.</p>}
      </div>
      <div className="admin-course-list">
        <div className="eyebrow">ÉVALUATIONS EXISTANTES</div>
        <h2>Examens et quiz</h2>
        {message && <p className="auth-message" role="status">{message}</p>}
        {items.length ? items.map(item => (
          <article className="module-editor-card" key={item.id}>
            <div className="module-editor-heading">
              <div>
                <strong>{item.title}</strong>
                <small>{courses.find(course => course.id === item.course_id)?.title || "Formation"} · {item.assessment_type} · Seuil : {item.passing_score ?? 80}/100</small>
              </div>
              <span className="status-pill">{item.is_published ? "Publié" : "Brouillon"}</span>
            </div>
            <div className="lesson-row">
              <span>{item.is_required ? "Obligatoire" : "Facultative"}</span>
              <button type="button" className="small-action" onClick={() => togglePublication(item)}>
                {item.is_published ? "Dépublier" : "Publier"}
              </button>
            </div>
            <AssessmentQuestionEditor assessmentId={item.id} />
          </article>
        )) : <p>Aucune évaluation créée.</p>}
      </div>
    </section>
  );
}
