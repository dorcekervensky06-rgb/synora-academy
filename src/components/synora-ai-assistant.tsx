"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

type Message = { role:"user"|"assistant"; content:string };

const starters = [
  "Comment accéder à une formation ?",
  "Comment poser une question sur un PDF ?",
  "Comment obtenir mon certificat ?"
];

export function SynoraAIAssistant() {
  const [open,setOpen]=useState(false);
  const [input,setInput]=useState("");
  const [busy,setBusy]=useState(false);
  const [mode,setMode]=useState<"ai"|"guide"|"unknown">("unknown");
  const [messages,setMessages]=useState<Message[]>([
    {role:"assistant",content:"Bonjour ! Je suis SYNORA AI, ton assistant pour utiliser la plateforme. Je peux te guider dans les formations, les PDF, les évaluations, les certificats et les démarches de ton compte. Je ne réalise pas les devoirs et examens à ta place."}
  ]);
  const bottomRef=useRef<HTMLDivElement>(null);

  useEffect(()=>{bottomRef.current?.scrollIntoView({behavior:"smooth",block:"end"});},[messages,busy,open]);

  async function send(event?:FormEvent<HTMLFormElement>,preset?:string) {
    event?.preventDefault();
    const text=(preset ?? input).trim();
    if(!text || busy || text.length>2000)return;
    const next=[...messages,{role:"user" as const,content:text}];
    setMessages(next);setInput("");setBusy(true);
    try {
      const response=await fetch("/api/assistant",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:next.slice(-12)})});
      const data=await response.json();
      if(!response.ok)throw new Error(data.error || "L'assistant est momentanément indisponible.");
      setMessages(current=>[...current,{role:"assistant",content:data.reply}]);
      setMode(data.mode || "ai");
    } catch(error) {
      setMessages(current=>[...current,{role:"assistant",content:error instanceof Error?error.message:"Impossible de joindre SYNORA AI. Réessaie dans un instant."}]);
    } finally {setBusy(false);}
  }

  return <div className="synora-ai-root">
    {open && <section className="synora-ai-panel" aria-label="Assistant SYNORA AI">
      <header className="synora-ai-head"><div className="synora-ai-avatar">S<span>.</span></div><div><strong>SYNORA AI</strong><small>Assistant de la plateforme</small></div><button type="button" aria-label="Fermer SYNORA AI" onClick={()=>setOpen(false)}>×</button></header>
      <div className="synora-ai-notice">Aide à l'utilisation de l'application · Pas de réalisation de devoirs ni d'examens.</div>
      <div className="synora-ai-messages" aria-live="polite">
        {messages.map((message,index)=><div key={index} className={`synora-ai-message ${message.role}`}>{message.content}</div>)}
        {busy && <div className="synora-ai-message assistant synora-ai-typing">SYNORA AI réfléchit…</div>}
        <div ref={bottomRef}/>
      </div>
      {messages.length===1 && <div className="synora-ai-starters">{starters.map(item=><button key={item} type="button" disabled={busy} onClick={()=>void send(undefined,item)}>{item}</button>)}</div>}
      <form className="synora-ai-form" onSubmit={send}><textarea value={input} onChange={event=>setInput(event.target.value)} onKeyDown={event=>{if(event.key==="Enter"&&!event.shiftKey){event.preventDefault();void send();}}} maxLength={2000} rows={2} placeholder="Écris ta question…" aria-label="Votre message à SYNORA AI"/><button type="submit" disabled={busy||!input.trim()} aria-label="Envoyer">➤</button></form>
      <div className="synora-ai-foot">{mode==="guide"?"Mode guide · Réponses d'orientation":"Les réponses peuvent nécessiter une vérification auprès du support."}</div>
    </section>}
    <button className={`synora-ai-launcher ${open?"is-open":""}`} type="button" onClick={()=>setOpen(value=>!value)} aria-label={open?"Fermer SYNORA AI":"Ouvrir SYNORA AI"}>
      {open?<span>×</span>:<><span className="synora-ai-launcher-mark">S<span>.</span></span><span className="synora-ai-launcher-label">SYNORA AI</span></>}
    </button>
  </div>;
}
