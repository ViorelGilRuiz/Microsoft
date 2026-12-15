"use client";

import { useRef, useState, type FormEvent } from "react";
import { beginPractice, gradePractice, askTutor } from "./practice-actions";
import type { ExamQuestion } from "../lib/exam-engine";

type Grade = Awaited<ReturnType<typeof gradePractice>>;
type Attempt = Grade & { selection: string };
const guide = "https://learn.microsoft.com/es-es/credentials/certifications/resources/study-guides/az-900";

export function Tutor({ feedback }: { feedback?: Grade }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Awaited<ReturnType<typeof askTutor>>>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  async function search(value: string) {
    setQuery(value); setBusy(true); setError(false); setResults(undefined);
    try { setResults(await askTutor(value)); } catch { setError(true); } finally { setBusy(false); }
  }
  function submit(event: FormEvent) { event.preventDefault(); if (query.trim() && !busy) void search(query.trim()); }
  return <section className="panel lesson az-professor" aria-labelledby="az-tutor-title">
    <h2 id="az-tutor-title">Profesor AZ-900</h2>
    <p>Consulta conceptos, diferencias entre servicios y prácticas recomendadas.</p>
    {feedback && <div className="example"><div><strong>Consejo para esta pregunta</strong><p>{feedback.advice}</p><a href={feedback.source} target="_blank" rel="noreferrer">Ampliar en Microsoft Learn</a></div></div>}
    <form className="az-search" onSubmit={submit}>
      <label>Escribe tu duda<input type="search" value={query} maxLength={240} placeholder="¿RBAC o Azure Policy?" onChange={event => setQuery(event.target.value)} /></label>
      <button className="primary" type="submit" disabled={busy || !query.trim()}>Consultar</button>
    </form>
    <div className="actions">{["RBAC o Azure Policy", "VPN o ExpressRoute", "Blob o Azure Files"].map(topic => <button key={topic} className="text-button" disabled={busy} onClick={() => void search(topic)}>{topic}</button>)}</div>
    <div aria-live="polite">
      {busy && <p>Buscando en el temario…</p>}
      {error && <p>No se pudo consultar el profesor. Inténtalo otra vez.</p>}
      {results?.length === 0 && <p>No encontré material para esa duda. Prueba con el nombre del servicio o consulta la <a href={guide} target="_blank" rel="noreferrer">guía oficial AZ-900</a>.</p>}
      {results?.map(result => <article className="az-tutor-result" key={result.title}><h3>{result.title}</h3><p>{result.explanation}</p><p><strong>En la práctica.</strong> {result.advice}</p><a href={result.source} target="_blank" rel="noreferrer">Consultar Microsoft Learn</a></article>)}
    </div>
  </section>;
}

export default function Practice() {
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [attempts, setAttempts] = useState<Record<string, Attempt>>({});
  const [index, setIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [selection, setSelection] = useState<string>();
  const inFlight = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const question = questions[index];
  const feedback = question && attempts[question.id];
  const answers = Object.values(attempts);
  const correct = answers.filter(item => item.correct).length;
  const misses = questions.filter(item => attempts[item.id]?.correct === false);
  const points = questions.length ? new Intl.NumberFormat("es-ES", { maximumFractionDigits: 2 }).format(correct * 10 / questions.length) : "0";

  function reset(next: ExamQuestion[]) {
    setQuestions(next); setAttempts({}); setIndex(0); setSelection(undefined); setFinished(false); setError("");
  }
  async function start(size: number) {
    if (inFlight.current) return;
    inFlight.current = true; setBusy(true); setError("");
    try { reset(await beginPractice(size)); } catch { setError("No se pudo iniciar el test. Inténtalo de nuevo."); }
    finally { inFlight.current = false; setBusy(false); }
  }
  async function answer(option: string) {
    if (!question || feedback || inFlight.current) return;
    inFlight.current = true; setBusy(true); setSelection(option); setError("");
    try {
      const result = await gradePractice(question.id, option);
      setAttempts(current => ({ ...current, [question.id]: { ...result, selection: option } }));
    } catch { setSelection(undefined); setError("No se pudo corregir la respuesta. Puedes volver a marcarla."); }
    finally { inFlight.current = false; setBusy(false); }
  }
  function next() {
    if (index + 1 === questions.length) setFinished(true);
    else { setIndex(index + 1); setSelection(undefined); }
    requestAnimationFrame(() => heading.current?.focus());
  }
  return <div className="az-practice">
    <section className="panel lesson question-panel" aria-label="Práctica AZ-900">
      <div className="actions"><button className="primary" disabled={busy} onClick={() => void start(5)}>Ronda de 5 preguntas</button><button className="text-button" disabled={busy} onClick={() => void start(10)}>Test de 10 preguntas</button></div>
      {questions.length > 0 && <div className="az-score" role="status"><strong>{points}/10</strong><span>{correct} aciertos</span><span>{answers.length - correct} errores</span><span>{answers.length}/{questions.length} respondidas</span></div>}
      {error && <p role="alert">{error}</p>}
      {!question && <p>Elige una ronda para empezar. Cada respuesta se corrige al marcarla.</p>}
      {question && !finished && <>
        <div className="question-top"><span className="tag">{question.domain}</span><span className="question-count">Pregunta {index + 1} de {questions.length}</span></div>
        <h2 ref={heading} tabIndex={-1}>{question.prompt}</h2>
        <div className="answers" role="group" aria-label="Opciones de respuesta">{question.options.map((option, position) =>
          <button key={option.id} className={"answer" + (feedback?.expected === option.text ? " az-right" : feedback?.selection === option.id ? " az-wrong" : selection === option.id ? " chosen" : "")}
            disabled={busy || !!feedback} aria-pressed={selection === option.id} onClick={() => void answer(option.id)}>
            <span>{String.fromCharCode(65 + position)}</span>{option.text}
          </button>)}</div>
        {busy && <p role="status">Comprobando…</p>}
        {feedback && <div className="az-correction" role="status">
          <strong>{feedback.correct ? "Correcta" : "Incorrecta"} · {feedback.correct ? "+" + (10 / questions.length).toLocaleString("es-ES", { maximumFractionDigits: 2 }) : "+0"} puntos</strong>
          <p><strong>Respuesta esperada.</strong> {feedback.expected}</p>
          <p><strong>Por qué y qué descartar.</strong> {feedback.explanation}</p>
          <p><strong>Buena práctica.</strong> {feedback.advice}</p>
          <a href={feedback.source} target="_blank" rel="noreferrer">Leer en Microsoft Learn</a>
        </div>}
        {feedback && <button className="primary" onClick={next}>{index + 1 === questions.length ? "Ver resultado" : "Siguiente pregunta"}</button>}
      </>}
      {finished && <div><h2 ref={heading} tabIndex={-1}>Resultado de la ronda</h2>
        <p>Nota de práctica: {points}/10. {misses.length ? "Repasa los errores antes de empezar otra ronda." : "Has acertado todas las preguntas de esta ronda."}</p>
        {misses.map(item => <details className="az-tutor-result" key={item.id}><summary>{item.prompt}</summary><p><strong>Respuesta esperada.</strong> {attempts[item.id].expected}</p><p>{attempts[item.id].explanation}</p><p>{attempts[item.id].advice}</p><a href={attempts[item.id].source} target="_blank" rel="noreferrer">Repasar en Microsoft Learn</a></details>)}
        {misses.length > 0 && <button className="primary" onClick={() => reset(misses)}>Reintentar solo los errores</button>}
      </div>}
    </section>
    <Tutor feedback={finished ? undefined : feedback}/>
  </div>;
}
