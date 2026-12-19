"use client";

import { FormEvent, useEffect, useState } from "react";

type Reply = { id:string; question_id:string; reply_text:string; created_at:string; author_name:string; is_formateur:boolean };
type Question = { id:string; question_text:string; page_number:number|null; status:string; created_at:string; student_name:string; student_id:string; replies:Reply[] };

export function BookQuestions({ lessonId }: { lessonId:string }) {
  const [questions,setQuestions]=useState<Question[]>([]);
  const [canAsk,setCanAsk]=useState(false);
  const [canReply,setCanReply]=useState(false);
  const [question,setQuestion]=useState("");
  const [pageNumber,setPageNumber]=useState("");
  const [replyDrafts,setReplyDrafts]=useState<Record<string,string>>({});
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);

  async function load() {
    const response=await fetch(`/api/books/${lessonId}/questions`,{cache:"no-store"});
    const data=await response.json();
    if(!response.ok){setMessage(data.error || "Impossible de charger les échanges.");return;}
    setQuestions(data.questions || []);
    setCanAsk(Boolean(data.canAsk));
    setCanReply(Boolean(data.canReply));
  }
  useEffect(()=>{
    let cancelled=false;
    fetch(`/api/books/${lessonId}/questions`,{cache:"no-store"})
      .then(async response=>({ok:response.ok,data:await response.json()}))
      .then(({ok,data})=>{
        if(cancelled)return;
        if(!ok){setMessage(data.error || "Impossible de charger les échanges.");return;}
        setQuestions(data.questions || []);
        setCanAsk(Boolean(data.canAsk));
        setCanReply(Boolean(data.canReply));
      })
      .catch(()=>{if(!cancelled)setMessage("Impossible de charger les échanges.");});
    return ()=>{cancelled=true;};
  },[lessonId]);

  async function submitQuestion(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setBusy(true);setMessage("");
    try{
      const response=await fetch(`/api/books/${lessonId}/questions`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question,pageNumber:pageNumber?Number(pageNumber):null})});
      const data=await response.json();
      if(!response.ok){setMessage(data.error || "Impossible d’envoyer la question.");return;}
      setQuestion("");setPageNumber("");setMessage("Question publiée. Le formateur pourra y répondre dans cet espace.");await load();
    }catch{setMessage("Impossible de joindre le serveur.");}finally{setBusy(false);}
  }

  async function submitReply(event:FormEvent<HTMLFormElement>,questionId:string){
    event.preventDefault();setBusy(true);setMessage("");
    try{
      const response=await fetch(`/api/books/questions/${questionId}/reply`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({reply:replyDrafts[questionId] || ""})});
      const data=await response.json();
      if(!response.ok){setMessage(data.error || "Impossible d’envoyer la réponse.");return;}
      setReplyDrafts(current=>({...current,[questionId]:""}));setMessage("Réponse publiée.");await load();
    }catch{setMessage("Impossible de joindre le serveur.");}finally{setBusy(false);}
  }

  return <section className="admin-course-list book-questions" aria-labelledby="book-questions-title">
    <div className="eyebrow">ÉCHANGES AUTOUR DU DOCUMENT</div>
    <h2 id="book-questions-title">Questions sur ce PDF</h2>
    <p className="sublead">Posez une question précise sur le contenu du document. Indiquez la page concernée pour aider le formateur à vous répondre.</p>
    {message && <p className="auth-message" role="status">{message}</p>}
    {canAsk && <form className="course-form" onSubmit={submitQuestion}>
      <label>Votre question<textarea required minLength={10} maxLength={3000} rows={4} value={question} onChange={event=>setQuestion(event.target.value)} placeholder="Quelle notion du document souhaitez-vous comprendre ?" /></label>
      <label>Numéro de page (facultatif)<input type="number" min="1" max="10000" value={pageNumber} onChange={event=>setPageNumber(event.target.value)} placeholder="Ex. 12" /></label>
      <button className="primary-btn auth-submit" disabled={busy || question.trim().length<10}>Publier la question <span>→</span></button>
    </form>}
    {!canAsk && !canReply && <p>Inscrivez-vous à cette formation pour participer aux échanges sur ce document.</p>}
    <div className="book-question-list">
      {questions.length ? questions.map(item=><article className="module-editor-card" key={item.id}>
        <div className="module-editor-heading"><div><strong>{item.student_name}</strong><small>{new Date(item.created_at).toLocaleString("fr-FR")}{item.page_number ? ` · Page ${item.page_number}` : ""}</small></div><span className="status-pill">{item.status==="answered"?"Répondu":item.status==="closed"?"Clôturé":"En attente"}</span></div>
        <p>{item.question_text}</p>
        {item.replies.map(reply=><div className="book-question-reply" key={reply.id}><strong>{reply.author_name} {reply.is_formateur?"· Formateur":""}</strong><small>{new Date(reply.created_at).toLocaleString("fr-FR")}</small><p>{reply.reply_text}</p></div>)}
        {canReply && item.status!=="closed" && <form className="course-form" onSubmit={event=>submitReply(event,item.id)}>
          <label>Répondre à cette question<textarea required minLength={2} maxLength={3000} rows={3} value={replyDrafts[item.id] || ""} onChange={event=>setReplyDrafts(current=>({...current,[item.id]:event.target.value}))} placeholder="Réponse pédagogique du formateur…" /></label>
          <button type="submit" className="small-action" disabled={busy || (replyDrafts[item.id] || "").trim().length<2}>Envoyer la réponse</button>
        </form>}
      </article>) : <p>Aucune question pour ce PDF. Soyez le premier à demander une explication.</p>}
    </div>
  </section>;
}
