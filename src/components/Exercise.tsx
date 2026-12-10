import { useState } from 'react';
import { useRecord } from '../hooks';
import { isCorrect } from '../scoring';

export function Arabic({text}: {text: string}) {
  return <details><summary>Auf Arabisch</summary><p className="reading-text" lang="ar" dir="rtl">{text}</p></details>;
}

export function CopyButton({text, label}: {text: string; label: string}) {
  const [message, setMessage] = useState('');
  return <div className="controls"><button onClick={async () => {
    try {
      await navigator.clipboard.writeText(text);
      setMessage('Kopiert.');
    } catch {
      setMessage('Bitte markiere und kopiere den Text manuell.');
    }
  }}>{label}</button><span role="status">{message}</span>
  {message.startsWith('Bitte') && <textarea aria-label={label} readOnly value={text}/>}</div>;
}

interface ExerciseProps {
  id: string;
  question: string;
  model?: string;
  answers?: string[];
  options?: string[];
  explanation?: string;
  writing?: boolean | string;
  instruction?: string;
  instructionArabic?: string;
  points?: number;
  criteria?: string[];
  correction?: string;
}

export default function Exercise({id, question, model, answers, options, explanation, writing, instruction, instructionArabic, points, criteria, correction}: ExerciseProps) {
  const draft = useRecord(id);
  const attempts = useRecord(id + ':attempts', '[]');
  const [checked, setChecked] = useState('');
  const isRight = !!answers && isCorrect(checked, answers);
  const prompt = (correction ?? ('Korrigiere meine Antwort auf A2–B1-Niveau. Erkläre Grammatik und Satzbau auf Deutsch und bei Bedarf auf Arabisch. Gib eine verbesserte Version.\n\nAufgabe: ' + question)) + '\n\nMeine Antwort:\n' + draft.value;
  return <section className="card">
    {instruction && <p><small>{instruction}{points !== undefined && ' · ' + points + ' P.'}</small></p>}
    {instructionArabic && <Arabic text={instructionArabic}/>}
    {options ? <fieldset><legend>{question}</legend>{options.map(option => <label className="option" key={option}>
      <input type="radio" name={id} disabled={!draft.ready} checked={draft.value === option}
        onChange={() => { draft.update(option); setChecked(''); }}/> {option}
    </label>)}</fieldset> : <label>{question}<textarea rows={writing ? 10 : 2} disabled={!draft.ready}
      value={draft.value} onChange={event => { draft.update(event.target.value); setChecked(''); }}/></label>}
    {answers && <button disabled={!draft.value.trim() || !attempts.ready} onClick={() => {
      let history: unknown = [];
      try { history = JSON.parse(attempts.value); } catch { /* Recover from an invalid older backup. */ }
      const previous = Array.isArray(history) ? history : [];
      attempts.update(JSON.stringify([...previous, {answer: draft.value, correct: isCorrect(draft.value, answers), date: Date.now()}]));
      setChecked(draft.value);
    }}>Antwort prüfen</button>}
    {checked && <p role="status" className={isRight ? 'feedback-correct' : 'feedback-incorrect'}>
      {isRight ? '✓ Richtig' : 'Noch einmal prüfen'}{explanation && ' · ' + explanation}
    </p>}
    {writing && <><p>{draft.value.trim() ? draft.value.trim().split(/\s+/).length : 0} Wörter{typeof writing === 'string' ? ' · Ziel: ' + writing : ' · Ziel: 80–100'}</p>
      {draft.value.trim() && <CopyButton text={draft.value} label="Antwort kopieren"/>}
    </>}
    {!answers && draft.value.trim() && <CopyButton text={prompt} label="Korrekturprompt kopieren"/>}
    {criteria?.length ? <details><summary>Bewertungskriterien</summary>
      <ul className="steps">{criteria.map(criterion => <li key={criterion}>{criterion}</li>)}</ul>
    </details> : null}
    {(model || answers) && <details><summary>Musterlösung</summary><p className="reading-text">{model ?? answers?.[0]}</p></details>}
    {(draft.error || attempts.error) && <p role="alert">Die Antwort konnte nicht gespeichert werden.</p>}
  </section>;
}
