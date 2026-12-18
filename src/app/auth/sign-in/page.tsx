"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient, emailOtp } from "@/lib/auth/client";

type Mode = "sign-in" | "sign-up" | "verify";

export default function SignInPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("sign-in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      if (mode === "verify") {
        const verification = await emailOtp.verifyEmail(email, otp);
        if (verification.error) {
          setMessage(verification.error.message || "Code invalide ou expiré.");
          return;
        }
        const session = await authClient.getSession();
        if (!session.data?.user && password) {
          const login = await authClient.signIn.email({ email, password });
          if (login.error) {
            setMessage("Adresse vérifiée. Connectez-vous maintenant avec votre mot de passe.");
            setMode("sign-in");
            return;
          }
        }
        router.replace("/student");
        return;
      }

      const result = mode === "sign-in"
        ? await authClient.signIn.email({ email, password })
        : await authClient.signUp.email({ name, email, password });
      if (result.error) {
        if (mode === "sign-in" && /email.*(not|isn.t)\s*verified/i.test(result.error.message || "")) {
          const sent = await emailOtp.sendVerificationOtp(email);
          if (sent.error) {
            setMessage(sent.error.message || "Impossible d’envoyer le code de vérification.");
          } else {
            setMode("verify");
            setMessage("Votre adresse n’est pas encore vérifiée. Un nouveau code vient d’être envoyé.");
          }
        } else {
          setMessage(result.error.message || "Impossible de terminer l'opération.");
        }
      } else if (mode === "sign-up") {
        setMode("verify");
        setMessage("Un code de vérification a été envoyé à votre adresse e-mail.");
      } else {
        router.replace("/student");
      }
    } catch {
      setMessage("Une erreur est survenue. Vérifiez les informations et réessayez.");
    } finally {
      setBusy(false);
    }
  }

  async function resendCode() {
    setBusy(true);
    setMessage("");
    try {
      const result = await emailOtp.sendVerificationOtp(email);
      setMessage(result.error?.message || "Un nouveau code a été envoyé.");
    } catch {
      setMessage("Impossible de renvoyer le code pour le moment.");
    } finally {
      setBusy(false);
    }
  }

  const heading = mode === "verify" ? "Vérifiez votre adresse e-mail." : mode === "sign-in" ? "Heureux de vous retrouver." : "Créez votre compte.";

  return (
    <main className="subpage">
      <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">S</span><span>SYNORA <b>ACADEMY</b></span></Link><Link className="nav-cta" href="/">Retour au site ↗</Link></header>
      <section className="subpage-content auth-wrap">
        <div className="eyebrow">ESPACE APPRENANT</div>
        <h1>{heading}</h1>
        <p className="sublead">{mode === "verify" ? "Saisissez le code reçu par e-mail pour activer votre compte." : "Accédez à votre espace d’apprentissage SYNORA Academy."}</p>
        <form className="auth-form" onSubmit={submit}>
          {mode === "sign-up" && <label>Nom complet<input autoComplete="name" required value={name} onChange={e=>setName(e.target.value)} /></label>}
          <label>Adresse e-mail<input type="email" autoComplete="email" required disabled={mode === "verify"} value={email} onChange={e=>setEmail(e.target.value)} /></label>
          {mode === "verify" ? <label>Code de vérification<input inputMode="numeric" autoComplete="one-time-code" required minLength={6} maxLength={8} value={otp} onChange={e=>setOtp(e.target.value)} /></label> : <label>Mot de passe<input type="password" autoComplete={mode === "sign-in" ? "current-password" : "new-password"} minLength={8} required value={password} onChange={e=>setPassword(e.target.value)} /></label>}
          {message && <p className="auth-message" role="status">{message}</p>}
          <button className="primary-btn auth-submit" disabled={busy}>{busy ? "Veuillez patienter…" : mode === "verify" ? "Vérifier mon adresse" : mode === "sign-in" ? "Se connecter" : "Créer mon compte"} <span>→</span></button>
        </form>
        {mode === "verify" && <button type="button" className="resend-code" disabled={busy} onClick={resendCode}>Renvoyer le code</button>}
        {mode === "sign-in" && <p className="auth-switch"><Link href="/auth/forgot-password">Mot de passe oublié ?</Link></p>}
        <p className="auth-switch">{mode === "verify" ? "Vous souhaitez revenir à la connexion ?" : mode === "sign-in" ? "Vous n’avez pas encore de compte ?" : "Vous avez déjà un compte ?"} <button type="button" onClick={()=>{setMode(mode === "sign-in" ? "sign-up" : "sign-in");setMessage("");setOtp("");}}>{mode === "sign-in" ? "Créer un compte" : "Retour à la connexion"}</button></p>
        <p className="auth-footnote">Les données de compte sont utilisées pour gérer votre accès et votre progression pédagogique. En créant un compte, vous reconnaissez avoir pris connaissance de notre <Link href="/privacy">Politique de confidentialité</Link> et de nos <Link href="/terms">Conditions générales d’utilisation</Link>.</p>
      </section>
    </main>
  );
}
