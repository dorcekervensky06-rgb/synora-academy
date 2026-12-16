"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function EnrollButton({courseId}:{courseId:string}) {
  const router=useRouter();
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  async function enroll(){
    setBusy(true);setMessage("");
    try{
      const response=await fetch("/api/enrollments",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({courseId})});
      const data=await response.json();
      if(!response.ok){setMessage(data.error || "L'inscription a échoué.");return;}
      setMessage("Inscription confirmée. Votre formation est dans votre espace apprenant.");
      router.refresh();
    }catch{setMessage("Impossible de joindre le serveur. Réessayez.");}
    finally{setBusy(false);}
  }
  return <div className="enroll-action"><button className="primary-btn" type="button" disabled={busy} onClick={enroll}>{busy?"Inscription…":"S’inscrire gratuitement"} <span>→</span></button>{message?<p className="auth-message" role="status">{message}</p>:null}</div>;
}
