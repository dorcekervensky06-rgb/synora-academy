"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const result = await authClient.requestPasswordReset({
        email: email.trim().toLowerCase(),
        redirectTo: `${window.location.origin}/auth/reset-password`,
      });
      if (result.error) {
        setMessage(result.error.message || "Impossible d’envoyer le lien de réinitialisation.");
      } else {
        setMessage("Si cette adresse correspond à un compte, un lien de réinitialisation sera envoyé. Vérifiez également vos courriers indésirables.");
      }
    } catch {
      setMessage("Une erreur est survenue. Réessayez dans quelques instants.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="subpage">
      <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></Link><Link className="nav-cta" href="/auth/sign-in">Connexion ↗</Link></header>
      <section className="subpage-content auth-wrap">
        <div className="eyebrow">RÉCUPÉRATION DU COMPTE</div>
        <h1>Mot de passe oublié ?</h1>
        <p className="sublead">Indiquez l’adresse e-mail associée à votre compte. Nous vous enverrons les instructions pour choisir un nouveau mot de passe.</p>
        <form className="auth-form" onSubmit={submit}>
          <label>Adresse e-mail<input type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} /></label>
          {message && <p className="auth-message" role="status">{message}</p>}
          <button className="primary-btn auth-submit" disabled={busy}>{busy ? "Envoi en cours…" : "Envoyer le lien"} <span>→</span></button>
        </form>
        <p className="auth-switch"><Link href="/auth/sign-in">Retour à la connexion</Link></p>
      </section>
    </main>
  );
}
