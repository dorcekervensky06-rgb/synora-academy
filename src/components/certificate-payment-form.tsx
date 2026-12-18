"use client";

import { FormEvent, useState } from "react";

type Props = {
  enrollmentId: string;
  courseTitle: string;
  fee: number;
  paymentStatus?: string | null;
  paymentReference?: string | null;
  natcashNumber?: string;
  moncashNumber?: string;
};

export function CertificatePaymentForm({ enrollmentId, courseTitle, fee, paymentStatus, paymentReference, natcashNumber, moncashNumber }: Props) {
  const [method, setMethod] = useState("NatCash");
  const [payerName, setPayerName] = useState("");
  const [payerPhone, setPayerPhone] = useState("");
  const [reference, setReference] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState(paymentStatus || "");
  const [savedReference, setSavedReference] = useState(paymentReference || "");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) { setMessage("Ajoutez la fiche ou la photo du reçu de transfert."); return; }
    if (file.size > 1.5 * 1024 * 1024) { setMessage("Le reçu ne doit pas dépasser 1,5 Mo."); return; }
    setBusy(true); setMessage("");
    try {
      const proofDataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Lecture du fichier impossible."));
        reader.onerror = () => reject(new Error("Lecture du fichier impossible."));
        reader.readAsDataURL(file);
      });
      const response = await fetch("/api/certificate-payments", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enrollmentId, paymentMethod: method, payerName, payerPhone, paymentReference: reference, proofDataUrl, proofFileName: file.name }),
      });
      const data = await response.json();
      if (!response.ok) { setMessage(data.error || "Soumission impossible."); return; }
      setStatus("pending");
      setSavedReference(data.payment.payment_reference || "");
      setMessage("Votre reçu a été envoyé. Le paiement reste en attente de vérification par l’administration.");
      setReference("");
      setFile(null);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Impossible de joindre le serveur. Réessayez.");
    } finally { setBusy(false); }
  }

  const destination = method === "NatCash" ? natcashNumber : moncashNumber;

  return <article className="module-editor-card">
    <strong>{courseTitle}</strong>
    <p>Frais de délivrance du certificat : <b>{Number(fee).toLocaleString("fr-FR")} GDS</b>.</p>
    {status === "verified" ? <p className="notice">Paiement vérifié. Votre dossier peut être examiné pour l’émission du certificat.</p>
      : status === "pending" ? <p className="notice">Paiement en attente de vérification. {savedReference ? `Référence : ${savedReference}` : "Votre reçu a bien été soumis."}</p>
      : <>
        <form className="auth-form" onSubmit={submit}>
          <label>Mode de paiement
            <select value={method} onChange={event => setMethod(event.target.value)}>
              <option value="NatCash">NatCash</option><option value="MonCash">MonCash</option>
            </select>
          </label>
          <div className="notice">
            <b>Numéro officiel de réception — {method}</b>
            <p>{destination || "Les coordonnées de réception ne sont pas encore configurées. Contactez l’administration avant de transférer."}</p>
            <small>Vérifiez le nom du bénéficiaire avant de confirmer le transfert.</small>
          </div>
          <label>Nom complet du payeur
            <input required minLength={3} maxLength={120} value={payerName} onChange={event => setPayerName(event.target.value)} autoComplete="name" placeholder="Nom et prénom" />
          </label>
          <label>Numéro de téléphone utilisé pour le transfert
            <input required inputMode="tel" maxLength={18} value={payerPhone} onChange={event => setPayerPhone(event.target.value)} placeholder="+509 0000 0000" />
          </label>
          <label>Référence de transaction (facultatif)
            <input maxLength={120} value={reference} onChange={event => setReference(event.target.value)} placeholder="Référence figurant sur le reçu" />
          </label>
          <label>Fiche / photo du reçu de transfert
            <input required type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={event => setFile(event.target.files?.[0] || null)} />
            <small>Formats acceptés : JPG, PNG, WEBP ou PDF. Taille maximale : 1,5 Mo.</small>
          </label>
          <p className="sublead">Ne saisissez jamais votre code PIN ni votre mot de passe. Le reçu est visible uniquement par l’administration autorisée. Le paiement doit être vérifié avant toute validation.</p>
          {message ? <p className="auth-message" role="status">{message}</p> : null}
          <button className="primary-btn" disabled={busy || !destination}>{busy ? "Envoi…" : "Envoyer le reçu"} <span>→</span></button>
          {!destination ? <small>Le formulaire sera disponible dès que les numéros de réception seront configurés par l’administration.</small> : null}
        </form>
      </>}
  </article>;
}
