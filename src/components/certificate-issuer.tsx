"use client";

import { useState } from "react";
import Link from "next/link";

type Enrollment = { enrollment_id: string; full_name: string; course_title: string; recipient_email: string };
type IssuedCertificate = { certificate_code: string; recipient_name: string; recipient_email: string | null; course_title: string; delivered_at: string | null };

export function CertificateIssuer({ enrollments, issuedCertificates }: { enrollments: Enrollment[]; issuedCertificates: IssuedCertificate[] }) {
  const [items, setItems] = useState(enrollments);
  const [issued, setIssued] = useState(issuedCertificates);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [rejectionNotes, setRejectionNotes] = useState<Record<string, string>>({});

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
      setIssued(current => [{ ...result.certificate, recipient_email: result.certificate.recipient_email, delivered_at: null }, ...current]);
      setMessage("Certificat émis : " + result.certificate.certificate_code + ". Il reste à le transmettre à l’étudiant.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Une erreur est survenue."); }
    finally { setBusy(null); }
  }


  async function rejectRequest(enrollmentId: string) {
    const reviewNote = (rejectionNotes[enrollmentId] || "").trim();
    if (reviewNote.length < 10) { setMessage("Ajoutez un motif précis d’au moins 10 caractères avant de rejeter la demande."); return; }
    setBusy(enrollmentId); setMessage("");
    try {
      const response = await fetch("/api/admin/certificates", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enrollmentId, action: "reject_request", reviewNote }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Rejet impossible.");
      setItems(current => current.filter(item => item.enrollment_id !== enrollmentId));
      setMessage("Demande rejetée. Le motif a été enregistré dans le dossier.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Une erreur est survenue."); }
    finally { setBusy(null); }
  }

  async function markDelivered(certificateCode: string) {
    setBusy(certificateCode); setMessage("");
    try {
      const response = await fetch("/api/admin/certificates", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ certificateCode, action: "mark_delivered" }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Mise à jour impossible.");
      setIssued(current => current.map(item => item.certificate_code === certificateCode ? { ...item, delivered_at: result.request.delivered_at } : item));
      setMessage("Transmission enregistrée pour " + certificateCode + ".");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Une erreur est survenue."); }
    finally { setBusy(null); }
  }

  return <div className="admin-course-list">
    <h2>Demandes de certificats à vérifier</h2>
    <p className="sublead">Contrôlez le dossier académique, l’adresse e-mail et le paiement avant l’émission. Après émission, imprimez le certificat ou enregistrez-le en PDF, puis transmettez-le manuellement à l’étudiant.</p>
    {message && <p className="notice" role="status">{message}</p>}
    {items.length ? items.map(item => <article key={item.enrollment_id}>
      <div><strong>{item.course_title}</strong><small>{item.full_name}</small><small>E-mail de réception : {item.recipient_email}</small></div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 210 }}>
        <button className="small-action" type="button" disabled={busy !== null} onClick={() => issue(item.enrollment_id)}>{busy === item.enrollment_id ? "Traitement…" : "Émettre"}</button>
        <textarea aria-label={"Motif de rejet pour " + item.full_name} placeholder="Motif du rejet (10 caractères minimum)" value={rejectionNotes[item.enrollment_id] || ""} onChange={event => setRejectionNotes(current => ({ ...current, [item.enrollment_id]: event.target.value }))} rows={2} maxLength={500} />
        <button className="small-action" type="button" disabled={busy !== null || (rejectionNotes[item.enrollment_id] || "").trim().length < 10} onClick={() => rejectRequest(item.enrollment_id)}>Rejeter avec motif</button>
      </div>
    </article>) : <p>Aucune demande de certificat en attente de vérification.</p>}
    <h2 style={{ marginTop: 38 }}>Transmission des certificats</h2>
    {issued.length ? issued.map(item => <article key={item.certificate_code}>
      <div><strong>{item.course_title}</strong><small>{item.recipient_name} · {item.certificate_code}</small><small>{item.recipient_email || "E-mail non renseigné"}</small><small>{item.delivered_at ? "Transmis le " + new Date(item.delivered_at).toLocaleString("fr-FR") : "En attente de transmission"}</small></div>
      <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
        <Link className="small-action" href={"/certificates/" + item.certificate_code} target="_blank">Vérifier</Link><Link className="small-action" href={"/certificates/" + item.certificate_code + "/print"} target="_blank">Imprimer / PDF</Link>
        {!item.delivered_at && <button className="small-action" type="button" disabled={busy !== null} onClick={() => markDelivered(item.certificate_code)}>{busy === item.certificate_code ? "Traitement…" : "Marquer transmis"}</button>}
      </div>
    </article>) : <p>Aucun certificat émis à transmettre.</p>}
  </div>;
}
