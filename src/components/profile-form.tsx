"use client";

import { FormEvent, useState } from "react";

type Props = { initialName: string; initialLanguage: string; email: string };

export function ProfileForm({ initialName, initialLanguage, email }: Props) {
  const [fullName, setFullName] = useState(initialName);
  const [preferredLanguage, setPreferredLanguage] = useState(initialLanguage);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setSaved(false);
    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, preferredLanguage }),
      });
      const result = await response.json();
      if (!response.ok) {
        setMessage(result.error || "Impossible d’enregistrer le profil.");
      } else {
        setFullName(result.profile.full_name);
        setPreferredLanguage(result.profile.preferred_language);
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
    <label>Nom complet<input autoComplete="name" required minLength={2} maxLength={120} value={fullName} onChange={event => setFullName(event.target.value)} /></label>
    <label>Langue préférée<select value={preferredLanguage} onChange={event => setPreferredLanguage(event.target.value)}>
      <option value="fr">Français</option><option value="ht">Kreyòl ayisyen</option><option value="en">English</option><option value="es">Español</option>
    </select></label>
    {message && <p className="auth-message" role="status">{message}</p>}
    <button className="primary-btn auth-submit" disabled={busy}>{busy ? "Enregistrement…" : "Enregistrer les modifications"} <span>→</span></button>
    {saved && <p className="notice">Les informations de profil ont été enregistrées.</p>}
  </form>;
}
