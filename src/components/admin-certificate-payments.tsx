"use client";

import { useCallback, useEffect, useState } from "react";

type Payment = { id:string; enrollment_id:string; amount_gds:number; payment_method:string|null; payment_reference:string|null; payer_name:string|null; payer_phone:string|null; proof_file_name:string|null; status:string; created_at:string; verified_at:string|null; full_name:string; email:string; course_title:string };

export function AdminCertificatePayments() {
  const [payments,setPayments]=useState<Payment[]>([]);
  const [busy,setBusy]=useState<string|null>(null);
  const [message,setMessage]=useState("");
  const [loading,setLoading]=useState(true);

  const load = useCallback(async () => {
    try {
      const response=await fetch("/api/admin/certificate-payments",{cache:"no-store"});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error || "Chargement impossible.");
      setPayments(data.payments || []);
    } catch(error) { setMessage(error instanceof Error ? error.message : "Erreur de chargement."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => {
    let active = true;
    async function initialLoad() {
      try {
        const response = await fetch("/api/admin/certificate-payments", { cache: "no-store" });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Chargement impossible.");
        if (active) setPayments(data.payments || []);
      } catch (error) {
        if (active) setMessage(error instanceof Error ? error.message : "Erreur de chargement.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void initialLoad();
    return () => { active = false; };
  }, []);

  async function decide(paymentId:string,decision:"verified"|"rejected") {
    setBusy(paymentId);setMessage("");
    try {
      const response=await fetch("/api/admin/certificate-payments",{
        method:"PATCH",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({paymentId,decision}),
      });
      const data=await response.json();
      if(!response.ok) throw new Error(data.error || "Mise à jour impossible.");
      setMessage(decision==="verified"?"Paiement marqué comme vérifié.":"Paiement rejeté.");
      await load();
    } catch(error) { setMessage(error instanceof Error ? error.message : "Erreur de mise à jour."); }
    finally { setBusy(null); }
  }

  return <section className="admin-course-list">
    <div className="eyebrow">CONTRÔLE DES TRANSACTIONS</div>
    <h2>Demandes de paiement des certificats</h2>
    <p className="sublead">Comparez le nom, le numéro, la référence et le reçu avec l’historique réel du portefeuille avant de confirmer. Une validation n’émet pas le certificat automatiquement.</p>
    {message ? <p className="notice" role="status">{message}</p> : null}
    {loading ? <p>Chargement des paiements…</p> : payments.length ? payments.map(payment=><article key={payment.id}>
      <div>
        <strong>{payment.course_title} — {Number(payment.amount_gds).toLocaleString("fr-FR")} GDS</strong>
        <small>Compte apprenant : {payment.full_name} · {payment.email}</small>
        <small>Payeur : {payment.payer_name || "—"} · Téléphone : {payment.payer_phone || "—"}</small>
        <small>{payment.payment_method || "Mode non indiqué"} · Référence : {payment.payment_reference || "—"}</small>
        <small>Soumis le {new Date(payment.created_at).toLocaleString("fr-FR")} · Statut : {payment.status}</small>
        <a className="small-action" href={`/api/admin/certificate-payments/${payment.id}/proof`} target="_blank" rel="noreferrer">Voir le reçu {payment.proof_file_name ? `· ${payment.proof_file_name}` : ""} ↗</a>
      </div>
      {payment.status==="pending" ? <div className="header-actions">
        <button className="small-action" type="button" disabled={busy!==null} onClick={()=>decide(payment.id,"verified")}>{busy===payment.id?"Traitement…":"Confirmer"}</button>
        <button className="small-action" type="button" disabled={busy!==null} onClick={()=>decide(payment.id,"rejected")}>Rejeter</button>
      </div> : <span className="status-pill">{payment.status==="verified"?"Vérifié":"Rejeté"}</span>}
    </article>) : <p>Aucune demande de paiement pour le moment.</p>}
    <button className="small-action" type="button" onClick={()=>{setLoading(true);void load();}} disabled={loading}>Actualiser</button>
  </section>;
}
