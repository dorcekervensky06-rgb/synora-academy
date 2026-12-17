"use client";

import { FormEvent, useState } from "react";

export function InstructorApplicationForm() {
  const [form, setForm] = useState({ professionalTitle: "", expertise: "", qualifications: "", experience: "", motivation: "" });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  function update(field: keyof typeof form, value: string) {
    setForm(current => ({ ...current, [field]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/instructor/applications", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) { setMessage(data.error || "Envoi impossible."); return; }
      setMessage("Candidature envoyée. Elle sera examinée par l’administration.");
    } catch { setMessage("Impossible de joindre le serveur."); }
    finally { setBusy(false); }
  }

  return <form className="course-form" onSubmit={submit}>
    <label>Titre professionnel ou spécialité<input required maxLength={120} value={form.professionalTitle} onChange={e => update("professionalTitle", e.target.value)} placeholder="Ex. : Sociologue, enseignant en informatique…" /></label>
    <label>Domaines d’expertise<textarea required maxLength={500} rows={3} value={form.expertise} onChange={e => update("expertise", e.target.value)} placeholder="Présentez vos domaines de compétence." /></label>
    <label>Formation et qualifications<textarea required maxLength={1200} rows={3} value={form.qualifications} onChange={e => update("qualifications", e.target.value)} placeholder="Diplômes, certifications et formations pertinentes." /></label>
    <label>Expérience professionnelle<textarea required maxLength={2000} rows={4} value={form.experience} onChange={e => update("experience", e.target.value)} placeholder="Décrivez vos expériences d’enseignement ou professionnelles." /></label>
    <label>Motivation<textarea required maxLength={2000} rows={4} value={form.motivation} onChange={e => update("motivation", e.target.value)} placeholder="Pourquoi souhaitez-vous devenir formateur sur SYNORA Academy ?" /></label>
    <p className="notice">Les candidatures sont examinées par l’administration. Aucun document personnel n’est téléversé dans cette première version ; un canal sécurisé sera ajouté après configuration d’un espace de stockage privé.</p>
    <button className="primary-btn auth-submit" disabled={busy}>{busy ? "Envoi…" : "Soumettre ma candidature"} <span>→</span></button>
    {message && <p className="auth-message" role="status">{message}</p>}
  </form>;
}
