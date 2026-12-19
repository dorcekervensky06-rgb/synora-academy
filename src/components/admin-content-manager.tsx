"use client";

import { FormEvent, useState } from "react";

type Course = { id: string; title: string };
type Lesson = {
  id: string;
  module_id: string;
  title: string;
  content_type: string;
  content_url: string | null;
  body: string | null;
  duration_minutes: number | null;
  is_published: boolean;
};
type Module = {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  lessons: Lesson[];
};

export function AdminContentManager({
  courses,
  initialModules,
}: {
  courses: Course[];
  initialModules: Module[];
}) {
  const [modules, setModules] = useState(initialModules);
  const [courseId, setCourseId] = useState(courses[0]?.id || "");
  const [moduleTitle, setModuleTitle] = useState("");
  const [moduleDescription, setModuleDescription] = useState("");
  const [lessonTitles, setLessonTitles] = useState<Record<string, string>>({});
  const [lessonTypes, setLessonTypes] = useState<Record<string, string>>({});
  const [lessonUrls, setLessonUrls] = useState<Record<string, string>>({});
  const [lessonBodies, setLessonBodies] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function createModule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "module", courseId, title: moduleTitle, description: moduleDescription }),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error || "Impossible de créer le module.");
      } else {
        setModules(current => [...current, { ...data.module, lessons: [] }]);
        setModuleTitle("");
        setModuleDescription("");
        setMessage("Module créé.");
      }
    } catch {
      setMessage("Impossible de joindre le serveur.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleLesson(lesson: Lesson) {
    setMessage("");
    try {
      const response = await fetch("/api/admin/content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId: lesson.id, isPublished: !lesson.is_published }),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error || "Impossible de modifier la publication.");
      } else {
        setModules(current => current.map(module =>
          module.id === lesson.module_id
            ? { ...module, lessons: module.lessons.map(item => item.id === lesson.id ? data.lesson : item) }
            : module
        ));
        setMessage(data.lesson.is_published ? "Leçon publiée." : "Leçon remise en brouillon.");
      }
    } catch {
      setMessage("Impossible de joindre le serveur.");
    }
  }

  async function createLesson(event: FormEvent<HTMLFormElement>, moduleId: string) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const contentType = lessonTypes[moduleId] || "text";
    try {
      const response = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "lesson",
          moduleId,
          title: lessonTitles[moduleId],
          contentType,
          contentUrl: lessonUrls[moduleId],
          lessonBody: lessonBodies[moduleId],
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error || "Impossible de créer la leçon.");
      } else {
        setModules(current => current.map(item =>
          item.id === moduleId ? { ...item, lessons: [...item.lessons, data.lesson] } : item
        ));
        setLessonTitles(current => ({ ...current, [moduleId]: "" }));
        setLessonUrls(current => ({ ...current, [moduleId]: "" }));
        setLessonBodies(current => ({ ...current, [moduleId]: "" }));
        setMessage("Leçon créée en brouillon.");
      }
    } catch {
      setMessage("Impossible de joindre le serveur.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="admin-content-manager">
      <div className="admin-editor">
        <div className="eyebrow">STRUCTURE PÉDAGOGIQUE</div>
        <h2>Créer un module</h2>
        {courses.length ? (
          <form className="course-form" onSubmit={createModule}>
            <label>Formation
              <select value={courseId} onChange={event => setCourseId(event.target.value)}>
                {courses.map(course => <option key={course.id} value={course.id}>{course.title}</option>)}
              </select>
            </label>
            <label>Titre du module
              <input required maxLength={180} value={moduleTitle} onChange={event => setModuleTitle(event.target.value)} placeholder="Ex. Préparer un formulaire" />
            </label>
            <label>Description
              <textarea rows={2} value={moduleDescription} onChange={event => setModuleDescription(event.target.value)} />
            </label>
            <button className="primary-btn auth-submit" disabled={busy}>Ajouter le module <span>→</span></button>
          </form>
        ) : <p>Créez d’abord une formation dans le catalogue.</p>}
      </div>

      <div className="admin-course-list">
        <div className="eyebrow">MODULES ET LEÇONS</div>
        <h2>Contenus pédagogiques</h2>
        {message && <p className="auth-message" role="status">{message}</p>}
        {modules.length ? modules.map(module => (
          <article className="module-editor-card" key={module.id}>
            <div className="module-editor-heading">
              <div><strong>{module.title}</strong><small>{courses.find(course => course.id === module.course_id)?.title || "Formation"}</small></div>
              <span className="status-pill">{module.lessons.length} leçon(s)</span>
            </div>
            {module.lessons.map(lesson => (
              <div className="lesson-row" key={lesson.id}>
                <span>{lesson.title}</span>
                <div className="course-actions">
                  <small>{lesson.content_type} · {lesson.is_published ? "Publié" : "Brouillon"}</small>
                  <button type="button" className="small-action" onClick={() => toggleLesson(lesson)}>
                    {lesson.is_published ? "Dépublier" : "Publier"}
                  </button>
                </div>
              </div>
            ))}
            <form className="lesson-quick-form" onSubmit={event => createLesson(event, module.id)}>
              <label>Nouvelle leçon
                <input required maxLength={180} value={lessonTitles[module.id] || ""} onChange={event => setLessonTitles(current => ({ ...current, [module.id]: event.target.value }))} placeholder="Titre de la leçon" />
              </label>
              <label>Type
                <select value={lessonTypes[module.id] || "text"} onChange={event => setLessonTypes(current => ({ ...current, [module.id]: event.target.value }))}>
                  <option value="text">Texte</option><option value="video">Vidéo</option><option value="document">Document</option><option value="external_link">Lien externe</option><option value="quiz">Quiz</option>
                </select>
              </label>
              {(lessonTypes[module.id] || "text") === "text" || (lessonTypes[module.id] || "text") === "quiz" ? (
                <label>Contenu
                  <textarea rows={2} value={lessonBodies[module.id] || ""} onChange={event => setLessonBodies(current => ({ ...current, [module.id]: event.target.value }))} placeholder="Contenu pédagogique ou consignes." />
                </label>
              ) : (
                <label>URL du contenu
                  <input type="url" value={lessonUrls[module.id] || ""} onChange={event => setLessonUrls(current => ({ ...current, [module.id]: event.target.value }))} placeholder="https://" />
                </label>
              )}
              <button type="submit" className="small-action" disabled={busy}>Ajouter la leçon</button>
            </form>
          </article>
        )) : <p>Aucun module créé pour le moment.</p>}
      </div>
    </section>
  );
}
