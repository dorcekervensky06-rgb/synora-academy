"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function EnrollButton({ courseId, initialEnrolled = false }: { courseId: string; initialEnrolled?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [enrolled, setEnrolled] = useState(initialEnrolled);
  const [message, setMessage] = useState("");

  async function enroll() {
    if (enrolled || busy) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId }),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error || "L'inscription a échoué.");
        return;
      }
      setEnrolled(true);
      setMessage(data.alreadyEnrolled
        ? "Vous êtes déjà inscrit à cette formation."
        : "Inscription confirmée. Votre formation est dans votre espace apprenant.");
      router.refresh();
    } catch {
      setMessage("Impossible de joindre le serveur. Réessayez.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="enroll-action">
      {enrolled
        ? <Link className="primary-btn" href="/student">Accéder à mon espace apprenant <span>→</span></Link>
        : <button className="primary-btn" type="button" disabled={busy} onClick={enroll}>
            {busy ? "Inscription…" : "S’inscrire gratuitement"} <span>→</span>
          </button>}
      {message ? <p className="auth-message" role="status">{message}</p> : null}
    </div>
  );
}
