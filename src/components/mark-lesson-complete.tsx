"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function MarkLessonComplete({lessonId,initialCompleted}:{lessonId:string;initialCompleted:boolean}){
  const router=useRouter();
  const [completed,setCompleted]=useState(initialCompleted);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  async function mark(){
    setBusy(true);setMessage("");
    try{
      const response=await fetch("/api/lessons/progress",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({lessonId})});
      const data=await response.json();
      if(!response.ok){setMessage(data.error || "Impossible d’enregistrer la progression.");return;}
      setCompleted(true);setMessage("Leçon validée.");router.refresh();
    }catch{setMessage("Impossible de joindre le serveur.");}
    finally{setBusy(false);}
  }
  return <div className="enroll-action"><button className="primary-btn" type="button" disabled={busy||completed} onClick={mark}>{completed?"Leçon terminée":busy?"Enregistrement…":"Marquer comme terminée"} <span>{completed?"✓":"→"}</span></button>{message?<p className="auth-message" role="status">{message}</p>:null}</div>;
}
