"use client";

import { FormEvent, Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";

function ResetPasswordForm() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) {
      setMessage("Le lien est incomplet ou expiré. Demandez un nouveau lien.");
      return;
    }
    if (password !== confirmation) {
      setMessage("Les deux mots de passe ne correspondent pas.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const result = await authClient.resetPassword({ newPassword: password, token });
      if (result.error) {
        setMessage(result.error.message || "Le lien est invalide ou expiré.");
      } else {
        setMessage("Votre mot de passe a été modifié. Vous pouvez maintenant vous connecter.");
        setTimeout(() => router.replace("/auth/sign-in"), 1600);
      }
    } catch {
      setMessage("Impossible de modifier le mot de passe. Demandez un nouveau lien.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="subpage">
      <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></Link><Link className="nav-cta" href="/auth/sign-in">Connexion ↗</Link></header>
      <section className="subpage-content auth-wrap">
        <div className="eyebrow">SÉCURITÉ DU COMPTE</div>
        <h1>Nouveau mot de passe</h1>
        <p className="sublead">Choisissez un mot de passe d’au moins 8 caractères pour sécuriser votre compte.</p>
        <form className="auth-form" onSubmit={submit}>
          <label>Nouveau mot de passe<input type="password" autoComplete="new-password" minLength={8} required value={password} onChange={event => setPassword(event.target.value)} /></label>
          <label>Confirmer le mot de passe<input type="password" autoComplete="new-password" minLength={8} required value={confirmation} onChange={event => setConfirmation(event.target.value)} /></label>
          {message && <p className="auth-message" role="status">{message}</p>}
          <button className="primary-btn auth-submit" disabled={busy || !token}>{busy ? "Modification…" : "Modifier mon mot de passe"} <span>→</span></button>
        </form>
        <p className="auth-switch"><Link href="/auth/forgot-password">Demander un nouveau lien</Link></p>
      </section>
    </main>
  );
}

export default function ResetPasswordPage() {
  return <Suspense fallback={<main className="subpage"><section className="subpage-content"><p>Chargement…</p></section></main>}><ResetPasswordForm /></Suspense>;
}
