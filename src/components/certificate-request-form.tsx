"use client";

import { FormEvent, useState } from "react";

type Props = { enrollmentId: string; accountEmail: string; requestStatus?: string | null; requestEmail?: string | null; reviewNote?: string | null };

export function CertificateRequestForm({ enrollmentId, accountEmail, requestStatus, requestEmail, reviewNote }: Props) {
  const [email, setEmail] = useState(requestEmail || accountEmail);
  const [status, setStatus] = useState(requestStatus || "");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/certificate-requests", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enrollmentId, email }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Demande impossible.");
      setStatus("pending");
      setMessage("Votre demande est enregistrée. L’administration vérifiera votre dossier et vous transmettra le certificat dans un délai maximal de 24 heures.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Une erreur est survenue.");
    } finally { setBusy(false); }
  }

  if (status === "pending" || status === "reviewing") return <div className="notice">
    <strong>Demande de certificat en cours de vérification.</strong>
    <p>Adresse de réception : {requestEmail || email}</p>
    <p>Après vérification du dossier, le certificat sera transmis dans un délai maximal de 24 heures.</p>
  </div>;
  if (status === "issued") return <div className="notice">Votre certificat a été approuvé et enregistré. L’administration vous le transmettra à cette adresse e-mail dans le délai annoncé.</div>;
  if (status === "rejected") return <div className="notice"><strong>Demande précédente rejetée.</strong><p>Motif communiqué par l’administration : {reviewNote || "Aucun motif détaillé n’a été enregistré. Contactez l’administration."}</p><p>Corrigez les éléments signalés. Si votre parcours académique est conforme et que le paiement est vérifié, vous pourrez soumettre une nouvelle demande. Les évaluations échouées doivent être reprises jusqu’à atteindre au moins 80 %.</p><form onSubmit={submit}><label>Adresse e-mail de réception<input type="email" required maxLength={254} value={email} onChange={event => setEmail(event.target.value)} autoComplete="email" /></label>{message && <p className="auth-message" role="status">{message}</p>}<button className="primary-btn" type="submit" disabled={busy || email.trim().toLowerCase() !== accountEmail.trim().toLowerCase()}>{busy ? "Envoi…" : "Soumettre à nouveau après correction"} <span>→</span></button></form></div>;

  return <form className="auth-form" onSubmit={submit}>
    <p>Votre paiement est vérifié. Confirmez l’adresse e-mail de votre compte pour ouvrir le dossier de délivrance.</p>
    <label>Adresse e-mail de réception
      <input type="email" required maxLength={254} value={email} onChange={event => setEmail(event.target.value)} autoComplete="email" />
    </label>
    <p className="sublead">Chaque certificat est vérifié individuellement. Après validation académique et administrative, il sera envoyé dans un délai maximal de 24 heures. N’indiquez jamais votre mot de passe.</p>
    {message ? <p className="auth-message" role="status">{message}</p> : null}
    <button className="primary-btn" type="submit" disabled={busy || email.trim().toLowerCase() !== accountEmail.trim().toLowerCase()}>
      {busy ? "Envoi…" : "Demander mon certificat"} <span>→</span>
    </button>
    {email.trim().toLowerCase() !== accountEmail.trim().toLowerCase() ? <small>Utilisez l’adresse e-mail associée à votre compte SYNORA Academy.</small> : null}
  </form>;
}
