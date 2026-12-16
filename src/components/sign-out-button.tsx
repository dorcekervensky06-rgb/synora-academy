"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";

export function SignOutButton() {
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function signOut() {
    setBusy(true);
    try {
      await authClient.signOut();
      router.replace("/auth/sign-in");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }
  return <button className="nav-cta signout-button" onClick={signOut} disabled={busy}>{busy ? "Déconnexion…" : "Se déconnecter"}</button>;
}
