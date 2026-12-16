"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";

export default function SignInPage() {
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const result = mode === "sign-in"
        ? await authClient.signIn.email({ email, password })
        : await authClient.signUp.email({ name, email, password });
      if (result.error) {
        setMessage(result.error.message || "Impossible de terminer l'opération.");
      } else {
        window.location.assign("/student");
      }
    } catch {
      setMessage("Une erreur est survenue. Réessayez.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="subpage">
      <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></Link><Link className="nav-cta" href="/">Retour au site ↗</Link></header>
      <section className="subpage-content auth-wrap">
        <div className="eyebrow">ESPACE APPRENANT</div>
        <h1>{mode === "sign-in" ? "Heureux de vous retrouver." : "Créez votre compte."}</h1>
        <p className="sublead">Accédez à votre espace d’apprentissage SYNORA Academy.</p>
        <form className="auth-form" onSubmit={submit}>
          {mode === "sign-up" && <label>Nom complet<input autoComplete="name" required value={name} onChange={e=>setName(e.target.value)} /></label>}
          <label>Adresse e-mail<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} /></label>
          <label>Mot de passe<input type="password" autoComplete={mode === "sign-in" ? "current-password" : "new-password"} minLength={8} required value={password} onChange={e=>setPassword(e.target.value)} /></label>
          {message && <p className="auth-message" role="alert">{message}</p>}
          <button className="primary-btn auth-submit" disabled={busy}>{busy ? "Veuillez patienter…" : mode === "sign-in" ? "Se connecter" : "Créer mon compte"} <span>→</span></button>
        </form>
        <p className="auth-switch">{mode === "sign-in" ? "Vous n’avez pas encore de compte ?" : "Vous avez déjà un compte ?"} <button type="button" onClick={()=>{setMode(mode === "sign-in" ? "sign-up" : "sign-in");setMessage("");}}>{mode === "sign-in" ? "Créer un compte" : "Se connecter"}</button></p>
        <p className="auth-footnote">En créant un compte, vous acceptez les conditions d’utilisation et la politique de confidentialité de la plateforme.</p>
      </section>
    </main>
  );
}
