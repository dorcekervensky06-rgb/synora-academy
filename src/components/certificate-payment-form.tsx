"use client";

import { FormEvent, useState } from "react";

type Props = { enrollmentId: string; courseTitle: string; fee: number; paymentStatus?: string | null; paymentReference?: string | null };

export function CertificatePaymentForm({ enrollmentId, courseTitle, fee, paymentStatus, paymentReference }: Props) {
  const [method, setMethod] = useState("NatCash");
  const [reference, setReference] = useState("");
  const [status, setStatus] = useState(paymentStatus || "");
  const [savedReference, setSavedReference] = useState(paymentReference || "");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/certificate-payments", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enrollmentId, paymentMethod: method, paymentReference: reference }),
      });
      const data = await response.json();
      if (!response.ok) { setMessage(data.error || "Soumission impossible."); return; }
      setStatus("pending");
      setSavedReference(data.payment.payment_reference);
      setMessage("Référence reçue. Le paiement doit maintenant être vérifié par l’administration.");
      setReference("");
    } catch {
      setMessage("Impossible de joindre le serveur. Réessayez.");
    } finally { setBusy(false); }
  }

  return <article className="module-editor-card">
    <strong>{courseTitle}</strong>
    <p>Frais de délivrance du certificat : <b>{Number(fee).toLocaleString("fr-FR")} GDS</b>.</p>
    {status === "verified" ? <p className="notice">Paiement vérifié. Votre dossier peut être examiné pour l’émission du certificat.</p>
      : status === "pending" ? <p className="notice">Paiement en attente de vérification. Référence : {savedReference}</p>
      : <>
        {status === "rejected" ? <p className="notice">La soumission précédente a été rejetée. Vérifiez la transaction et soumettez une nouvelle référence.</p> : null}
        <form className="auth-form" onSubmit={submit}>
          <label>Mode de paiement
            <select value={method} onChange={event => setMethod(event.target.value)}>
              <option value="NatCash">NatCash</option><option value="MonCash">MonCash</option><option value="Virement">Virement bancaire</option><option value="Autre">Autre</option>
            </select>
          </label>
          <label>Référence de transaction
            <input required minLength={4} maxLength={120} value={reference} onChange={event => setReference(event.target.value)} placeholder="Référence figurant sur votre reçu" />
          </label>
          <p className="sublead">Ne saisissez jamais votre code PIN ni votre mot de passe. Effectuez le paiement uniquement après avoir reçu les coordonnées officielles de SYNORA Academy. Cette page ne traite pas automatiquement les transactions.</p>
          {message ? <p className="auth-message" role="status">{message}</p> : null}
          <button className="primary-btn" disabled={busy}>{busy ? "Envoi…" : "Soumettre la référence"} <span>→</span></button>
        </form>
      </>}
  </article>;
}
