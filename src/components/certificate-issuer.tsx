"use client";

import { useState } from "react";

type Enrollment = { enrollment_id: string; full_name: string; course_title: string; recipient_email: string };

export function CertificateIssuer({ enrollments }: { enrollments: Enrollment[] }) {
  const [items, setItems] = useState(enrollments);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [verificationUrl, setVerificationUrl] = useState("");
  async function issue(enrollmentId: string) {
    setBusy(enrollmentId); setMessage("");
    try {
      const response = await fetch("/api/admin/certificates", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enrollmentId }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Émission impossible.");
      setItems(current => current.filter(item => item.enrollment_id !== enrollmentId));
      setMessage("Certificat émis : " + result.certificate.certificate_code);
      setVerificationUrl(result.certificate.qr_verification_url || "");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Une erreur est survenue."); }
    finally { setBusy(null); }
  }
  return <div className="admin-course-list"><h2>Demandes de certificats à vérifier</h2><p className="sublead">Contrôlez le dossier académique, l’identité du compte et le paiement avant de cliquer sur « Émettre ». Le délai de 24 heures concerne la transmission après validation complète.</p>
    {message && <p className="notice" role="status">{message}</p>}
    {verificationUrl && <p className="notice">Lien de vérification : <a href={verificationUrl} target="_blank" rel="noreferrer">{verificationUrl}</a></p>}
    {items.length ? items.map(item => <article key={item.enrollment_id}>
      <div><strong>{item.course_title}</strong><small>{item.full_name}</small><small>E-mail de réception : {item.recipient_email}</small></div>
      <button className="small-action" type="button" disabled={busy !== null} onClick={() => issue(item.enrollment_id)}>{busy === item.enrollment_id ? "Vérification…" : "Émettre"}</button>
    </article>) : <p>Aucune demande de certificat en attente de vérification.</p>}
  </div>;
}
