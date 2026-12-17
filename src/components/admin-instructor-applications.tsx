"use client";

import { useState } from "react";

type Application = {
  id: string; full_name: string; email: string; professional_title: string;
  expertise: string; qualifications: string; experience: string; motivation: string;
  status: "pending" | "approved" | "rejected"; submitted_at: string; review_note: string | null;
};

export function AdminInstructorApplications({ initialApplications }: { initialApplications: Application[] }) {
  const [applications, setApplications] = useState(initialApplications);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState("");
  const [message, setMessage] = useState("");

  async function decide(applicationId: string, decision: "approved" | "rejected") {
    setBusyId(applicationId); setMessage("");
    try {
      const response = await fetch("/api/admin/instructor-applications", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationId, decision, reviewNote: notes[applicationId] || "" }),
      });
      const data = await response.json();
      if (!response.ok) { setMessage(data.error || "Traitement impossible."); return; }
      setApplications(current => current.map(item => item.id === applicationId ? { ...item, status: decision, review_note: notes[applicationId] || null } : item));
      setMessage(decision === "approved" ? "Candidature approuvée. Le rôle formateur a été attribué." : "Candidature refusée.");
    } catch { setMessage("Impossible de joindre le serveur."); }
    finally { setBusyId(""); }
  }

  return <section className="admin-content-manager">
    <div className="admin-editor">
      <div className="eyebrow">RECRUTEMENT PÉDAGOGIQUE</div>
      <h2>Candidatures de formateurs</h2>
      <p className="sublead">Examinez les informations fournies et décidez d’approuver ou de refuser chaque candidature.</p>
      {message && <p className="auth-message" role="status">{message}</p>}
      {applications.length ? applications.map(item => <article key={item.id} className="application-review">
        <div className="application-heading"><div><strong>{item.full_name}</strong><small>{item.email} · {new Date(item.submitted_at).toLocaleDateString("fr-FR")}</small></div><span className="status-pill">{item.status === "pending" ? "En attente" : item.status === "approved" ? "Approuvée" : "Refusée"}</span></div>
        <p><b>Titre :</b> {item.professional_title}</p>
        <p><b>Expertise :</b> {item.expertise}</p>
        <p><b>Qualifications :</b> {item.qualifications}</p>
        <p><b>Expérience :</b> {item.experience}</p>
        <p><b>Motivation :</b> {item.motivation}</p>
        <label>Note administrative (facultative)<textarea rows={2} maxLength={1000} value={notes[item.id] ?? item.review_note ?? ""} onChange={e => setNotes(current => ({ ...current, [item.id]: e.target.value }))} /></label>
        {item.status === "pending" && <div className="application-actions">
          <button type="button" className="primary-btn" disabled={!!busyId} onClick={() => decide(item.id, "approved")}>{busyId === item.id ? "Traitement…" : "Approuver"}</button>
          <button type="button" className="small-action" disabled={!!busyId} onClick={() => decide(item.id, "rejected")}>Refuser</button>
        </div>}
      </article>) : <p>Aucune candidature pour le moment.</p>}
    </div>
  </section>;
}
