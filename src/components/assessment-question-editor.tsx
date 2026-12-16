"use client";

import { FormEvent, useState } from "react";

export function AssessmentQuestionEditor({ assessmentId }: { assessmentId: string }) {
  const [questionText, setQuestionText] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correct, setCorrect] = useState("0");
  const [points, setPoints] = useState("1");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function addQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      const response = await fetch(`/api/admin/assessments/${assessmentId}/questions`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionText, options, correctOptionIndex: Number(correct), points: Number(points) }),
      });
      const data = await response.json();
      if (!response.ok) { setMessage(data.error || "Impossible d’ajouter la question."); return; }
      setQuestionText(""); setOptions(["", "", "", ""]); setCorrect("0"); setPoints("1");
      setMessage("Question ajoutée à l’évaluation.");
    } catch { setMessage("Impossible de joindre le serveur."); }
    finally { setBusy(false); }
  }

  return <details className="question-editor">
    <summary>Ajouter une question</summary>
    <form className="course-form" onSubmit={addQuestion}>
      <label>Énoncé<textarea required maxLength={1500} rows={3} value={questionText} onChange={e => setQuestionText(e.target.value)} /></label>
      {options.map((option, index) => <label key={index}>Réponse {index + 1}
        <input required maxLength={500} value={option} onChange={e => setOptions(current => current.map((value, i) => i === index ? e.target.value : value))} />
      </label>)}
      <div className="form-pair">
        <label>Bonne réponse<select value={correct} onChange={e => setCorrect(e.target.value)}>{options.map((_, index) => <option key={index} value={index}>Réponse {index + 1}</option>)}</select></label>
        <label>Points<input type="number" min="0.1" max="1000" step="0.1" value={points} onChange={e => setPoints(e.target.value)} required /></label>
      </div>
      <button className="small-action" type="submit" disabled={busy}>{busy ? "Ajout…" : "Enregistrer la question"}</button>
      {message && <p className="auth-message" role="status">{message}</p>}
    </form>
  </details>;
}
