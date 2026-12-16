"use client";

import { useState } from "react";

type Question = { id: string; question_text: string; options: string[]; points: number };

export function AssessmentPlayer({ assessmentId, questions, passingScore }: {
  assessmentId: string; questions: Question[]; passingScore: number;
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ score: number; passed: boolean } | null>(null);
  const [message, setMessage] = useState("");

  async function submit() {
    if (Object.keys(answers).length !== questions.length) {
      setMessage("Répondez à toutes les questions avant de soumettre.");
      return;
    }
    setBusy(true); setMessage("");
    try {
      const response = await fetch(`/api/assessments/${assessmentId}/attempts`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const data = await response.json();
      if (!response.ok) { setMessage(data.error || "Impossible d’enregistrer votre tentative."); return; }
      setResult({ score: data.score, passed: data.passed });
    } catch {
      setMessage("Impossible de joindre le serveur.");
    } finally { setBusy(false); }
  }

  if (result) return <section className="assessment-result" aria-live="polite">
    <div className="eyebrow">RÉSULTAT ENREGISTRÉ</div>
    <h2>{result.score}%</h2>
    <p>{result.passed ? "Évaluation réussie. Votre résultat est enregistré dans votre dossier apprenant." : `Le seuil de réussite est de ${passingScore}%. Vous pourrez consulter votre résultat dans votre espace apprenant.`}</p>
  </section>;

  return <section className="assessment-player">
    {questions.map((question, index) => <fieldset className="assessment-question" key={question.id}>
      <legend>{index + 1}. {question.question_text}</legend>
      {question.options.map((option, optionIndex) => <label className="assessment-option" key={optionIndex}>
        <input type="radio" name={question.id} checked={answers[question.id] === optionIndex}
          onChange={() => setAnswers(current => ({ ...current, [question.id]: optionIndex }))} />
        <span>{option}</span>
      </label>)}
    </fieldset>)}
    {message && <p className="auth-message" role="alert">{message}</p>}
    <button className="primary-btn auth-submit" type="button" disabled={busy} onClick={submit}>
      {busy ? "Correction et enregistrement…" : "Soumettre mes réponses"} <span>→</span>
    </button>
  </section>;
}
