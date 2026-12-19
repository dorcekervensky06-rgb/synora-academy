"use client";

import { useEffect, useRef, useState } from "react";

type Question = { id: string; question_text: string; options: string[]; points: number };

export function AssessmentPlayer({ assessmentId, questions, passingScore, courseUrl }: {
  assessmentId: string; questions: Question[]; passingScore: number; courseUrl: string;
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState(false);
  const [starting, setStarting] = useState(false);
  const [started, setStarted] = useState(false);
  const [locked, setLocked] = useState(false);
  const [result, setResult] = useState<{ score: number; passed: boolean } | null>(null);
  const [message, setMessage] = useState("");
  const startRequested = useRef(false);
  const submitting = useRef(false);

  async function begin() {
    if (startRequested.current || starting || locked) return;
    startRequested.current = true;
    setStarting(true);
    setMessage("");
    try {
      const response = await fetch(`/api/assessments/${assessmentId}/attempts/start`, { method: "POST" });
      const data = await response.json();
      if (!response.ok) {
        setLocked(true);
        setMessage(data.error || "Cette évaluation n’est plus accessible.");
        return;
      }
      setStarted(true);
    } catch {
      startRequested.current = false;
      setMessage("Impossible d’ouvrir une tentative sécurisée. Réessayez ou contactez votre professeur.");
    } finally {
      setStarting(false);
    }
  }

  useEffect(() => {
    if (!started) return;
    const forfeit = () => {
      if (submitting.current) return;
      const url = `/api/assessments/${assessmentId}/attempts/forfeit`;
      if (!navigator.sendBeacon?.(url)) {
        void fetch(url, { method: "POST", keepalive: true, credentials: "same-origin" });
      }
    };
    const onDocumentClick = (event: MouseEvent) => {
      const target = event.target;
      if (target instanceof Element && target.closest("a[href]")) forfeit();
    };
    const onPopState = () => forfeit();
    const blockClipboard = (event: Event) => event.preventDefault();
    const blockShortcuts = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && ["a", "c", "x", "v", "p", "s"].includes(event.key.toLowerCase())) {
        event.preventDefault();
      }
    };
    window.addEventListener("pagehide", forfeit);
    window.addEventListener("beforeunload", forfeit);
    window.addEventListener("popstate", onPopState);
    document.addEventListener("click", onDocumentClick, true);
    document.addEventListener("copy", blockClipboard);
    document.addEventListener("cut", blockClipboard);
    document.addEventListener("paste", blockClipboard);
    document.addEventListener("contextmenu", blockClipboard);
    document.addEventListener("keydown", blockShortcuts);
    return () => {
      window.removeEventListener("pagehide", forfeit);
      window.removeEventListener("beforeunload", forfeit);
      window.removeEventListener("popstate", onPopState);
      document.removeEventListener("click", onDocumentClick, true);
      document.removeEventListener("copy", blockClipboard);
      document.removeEventListener("cut", blockClipboard);
      document.removeEventListener("paste", blockClipboard);
      document.removeEventListener("contextmenu", blockClipboard);
      document.removeEventListener("keydown", blockShortcuts);
    };
  }, [assessmentId, started]);

  async function submit() {
    if (!started || locked || Object.keys(answers).length !== questions.length) {
      setMessage("Répondez à toutes les questions avant de soumettre.");
      return;
    }
    submitting.current = true;
    setBusy(true); setMessage("");
    try {
      const response = await fetch(`/api/assessments/${assessmentId}/attempts`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const data = await response.json();
      if (!response.ok) {
        submitting.current = false;
        setMessage(data.error || "Impossible d’enregistrer votre tentative.");
        return;
      }
      setResult({ score: data.score, passed: data.passed });
    } catch {
      submitting.current = false;
      setMessage("Impossible de joindre le serveur. Ne quittez pas la page et contactez votre professeur.");
    } finally { setBusy(false); }
  }

  if (result) return <section className="assessment-result" aria-live="polite">
    <div className="eyebrow">RÉSULTAT ENREGISTRÉ</div>
    <h2>{result.score}%</h2>
    <p>{result.passed ? "Évaluation réussie. Votre résultat est enregistré dans votre dossier apprenant." : `Vous n’avez pas encore atteint ${passingScore} %. Reprenez les leçons du module, révisez vos points faibles, puis recommencez cette évaluation. Vous pouvez retenter gratuitement jusqu’à atteindre le seuil requis.`}</p>
    {!result.passed && <a className="primary-btn" href={courseUrl}>Revoir le module et recommencer <span>→</span></a>}
  </section>;

  if (!started) return <section className="assessment-player" aria-live="polite">
    {message && <p className="auth-message" role="alert">{message}</p>}
    {!locked && <button className="primary-btn auth-submit" type="button" disabled={starting} onClick={begin}>
      {starting ? "Préparation de votre tentative…" : "Commencer l’évaluation"} <span>→</span>
    </button>}
    {locked && <p className="auth-message" role="alert">Cette tentative est verrouillée. Contactez votre professeur.</p>}
  </section>;

  return <section className="assessment-player assessment-no-copy" onCopy={event => event.preventDefault()}
    onCut={event => event.preventDefault()} onPaste={event => event.preventDefault()}
    onContextMenu={event => event.preventDefault()} onDragStart={event => event.preventDefault()}>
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
    <p className="assessment-exit-warning">Attention : quitter cette page, actualiser le navigateur ou fermer l’onglet invalide définitivement cette tentative. Contactez le professeur en cas de problème technique.</p>
  </section>;
}
