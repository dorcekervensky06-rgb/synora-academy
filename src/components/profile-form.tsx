"use client";

import { FormEvent, useState } from "react";

type Props = {
  initialName: string;
  initialLanguage: string;
  email: string;
  instructor?: boolean;
  initialProfessionalTitle?: string | null;
  initialBio?: string | null;
  initialExpertise?: string | null;
  initialQualifications?: string | null;
};

export function ProfileForm({
  initialName, initialLanguage, email, instructor = false,
  initialProfessionalTitle = "", initialBio = "", initialExpertise = "", initialQualifications = "",
}: Props) {
  const [preferredLanguage, setPreferredLanguage] = useState(initialLanguage);
  const [professionalTitle, setProfessionalTitle] = useState(initialProfessionalTitle || "");
  const [bio, setBio] = useState(initialBio || "");
  const [expertise, setExpertise] = useState(initialExpertise || "");
  const [qualifications, setQualifications] = useState(initialQualifications || "");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setSaved(false);
    try {
      const response = await fetch(instructor ? "/api/instructor/profile" : "/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(instructor
          ? { preferredLanguage, professionalTitle, bio, expertise, qualifications }
          : { preferredLanguage }),
      });
      const result = await response.json();
      if (!response.ok) {
        setMessage(result.error || "Impossible d’enregistrer le profil.");
      } else {
        setPreferredLanguage(result.profile.preferred_language);
        if (instructor) {
          setProfessionalTitle(result.profile.professional_title || "");
          setBio(result.profile.bio || "");
          setExpertise(result.profile.expertise || "");
          setQualifications(result.profile.qualifications || "");
        }
        setSaved(true);
        setMessage("Votre profil a été mis à jour.");
      }
    } catch {
      setMessage("Une erreur est survenue. Réessayez.");
    } finally {
      setBusy(false);
    }
  }

  return <form className="auth-form" onSubmit={submit}>
    <label>Adresse e-mail<input type="email" value={email} disabled readOnly /></label>
    <label>Nom du compte<input value={initialName} disabled readOnly /></label>
    <p className="notice">Le nom du compte est définitif dès l’inscription. Il ne peut pas être modifié.</p>
    {instructor && <>
      <label>Titre professionnel<input value={professionalTitle} maxLength={120} placeholder="Ex. Sociologue, formateur en gestion de projet" onChange={event => setProfessionalTitle(event.target.value)} /></label>
      <label>Présentation professionnelle<textarea value={bio} maxLength={1200} rows={5} placeholder="Présentez votre parcours et votre approche pédagogique." onChange={event => setBio(event.target.value)} /></label>
      <label>Domaines d’expertise<textarea value={expertise} maxLength={500} rows={3} placeholder="Ex. Collecte de données, sociologie, cartographie…" onChange={event => setExpertise(event.target.value)} /></label>
      <label>Diplômes et qualifications<textarea value={qualifications} maxLength={1000} rows={3} placeholder="Indiquez vos diplômes, certifications et expériences pertinentes." onChange={event => setQualifications(event.target.value)} /></label>
    </>}
    <label>Langue préférée<select value={preferredLanguage} onChange={event => setPreferredLanguage(event.target.value)}>
      <option value="fr">Français</option><option value="ht">Kreyòl ayisyen</option><option value="en">English</option><option value="es">Español</option>
    </select></label>
    {message && <p className="auth-message" role="status">{message}</p>}
    <button className="primary-btn auth-submit" disabled={busy}>{busy ? "Enregistrement…" : "Enregistrer les modifications"} <span>→</span></button>
    {saved && <p className="notice">Les informations ont été enregistrées.</p>}
  </form>;
}
