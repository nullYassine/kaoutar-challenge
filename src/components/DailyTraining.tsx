import { useRecord } from '../hooks';
import { lessonsByDay } from '../data/lessons';
import Exercise, { Arabic, CopyButton } from './Exercise';
import Flashcards from './Flashcards';
import ListeningPlayer from './ListeningPlayer';

function MistakeNotes({day}: {day: number}) {
  const note = useRecord(day + ':review:notes');
  return <>
    <label className="no-print">Mein Fehler und die Korrektur
      <textarea rows={4} disabled={!note.ready} value={note.value} onChange={event => note.update(event.target.value)}/>
    </label>
    <p className="print-only">{note.value}</p>
    {note.error && <p role="alert">Die Notiz konnte nicht gespeichert werden.</p>}
  </>;
}

export default function DailyTraining({day, theme, topics, mod, tab}: {
  day: number; theme: string; topics: string[]; mod: number; tab: number;
}) {
  const entry = lessonsByDay.get(day);
  if (!entry) return null;
  const {grammar, words, readings, listening, writing, expressions, speaking} = entry;
  const id = (key: string) => day + ':lesson:' + key;
  const lesson = tab === 0;

  function grammarTask(index: number, key = 'grammar') {
    const rule = grammar[index];
    return <Exercise key={index} id={id(key + ':' + index)} question={rule.question}
      answers={[rule.answer]} explanation={rule.explanation}/>;
  }

  if (mod === 0) return lesson ? <>
    {grammar.map((rule, index) => <section className="lesson-unit" key={rule.question}>
      <h2>Regel 0{index + 1} — {topics[index]}</h2>
      <div className="card">
        <h3>{index + 1}.1 Erklärung</h3><p>{rule.explanation}</p><Arabic text={rule.arabic}/>
        <div className="lesson-example"><p>{rule.question}</p><p><strong>Lösung:</strong> {rule.answer}</p></div>
      </div>
    </section>)}
  </> : <>
    <h2>Grammatiktraining</h2>
    {grammar.map((_, index) => grammarTask(index))}
    <Exercise id={id('grammar:transfer')} question={'Schreibe zwei eigene Sätze zum Thema „' + theme + '“. Verwende je eine der beiden Regeln.'}
      model={'Vergleiche deine Sätze mit diesen Regeln: ' + grammar.map(rule => rule.explanation).join(' ')}/>
  </>;

  if (mod === 1) {
    if (tab === 2) return <Flashcards day={day} words={words.map(({word, arabic}) => ({front: word, back: arabic, arabic}))}/>;
    if (lesson) return <>
      <h2>15 Wörter des Tages</h2>
      {words.map(({word, arabic}, index) => <section className="card" key={word}>
        <small>WORT {String(index + 1).padStart(2, '0')}</small><h3>{word}</h3><Arabic text={arabic}/>
      </section>)}
      <h2>5 Redemittel</h2>
      {expressions.map(expression => <p className="lesson-example" key={expression}>{expression}</p>)}
    </>;
    return <>
      <h2>Wörter und Redemittel anwenden</h2>
      {words.filter((_, index) => index % 3 === 0).map(({word, arabic}, index) =>
        <Exercise key={word} id={id('word:' + index)} question={'Übersetze ins Deutsche: ' + arabic + '. Nomen bitte mit Artikel.'}
          answers={[word]}/>)}
      <Exercise id={id('expressions')} question="Verwende zwei Redemittel des Tages in einem kurzen Dialog." model={expressions.slice(0, 2).join(' / ')}/>
    </>;
  }

  if (mod === 2) return lesson ? <>
    {readings.map((reading, index) => <section className="card" key={reading.title}>
      <small>TEXT 0{index + 1}</small><h3>{reading.title}</h3><p>{reading.text}</p><Arabic text={reading.arabic}/>
    </section>)}
  </> : <>
    <h2>Leseverstehen</h2>
    {readings.map((reading, index) => <div key={reading.title}>
      <details className="card"><summary>{reading.title} erneut lesen</summary><p>{reading.text}</p></details>
      <Exercise id={id('read:' + index)} question={reading.question} model={reading.model}/>
    </div>)}
    <Exercise id={id('read:summary')} question="Fasse jeden der beiden Texte in einem eigenen Satz zusammen. Nenne dabei jeweils die wichtigste Information."/>
  </>;

  if (mod === 3) return <>
    <h2>{lesson ? 'Hörtext des Tages' : 'Hörverstehen'}</h2>
    <section className="card"><h3>{listening.title}</h3><ListeningPlayer text={listening.text}/></section>
    {lesson ? <ol className="steps">
      <li>Höre zuerst ohne Transkript und notiere das Thema.</li>
      <li>Höre ein zweites Mal und achte auf Namen, Zeiten und Gründe.</li>
      <li>Sprich einen kurzen Ausschnitt nach und fasse den Inhalt zusammen.</li>
    </ol> : <>
      <Exercise id={id('listen:detail')} question={listening.question} model={listening.model}/>
      <Exercise id={id('listen:summary')} question="Worum geht es? Notiere die Hauptaussage und ein weiteres Detail, das du gehört hast."/>
    </>}
  </>;

  if (mod === 4) return lesson ? <>
    <h2>Schreibtraining</h2>
    <section className="card"><h3>Aufgabe</h3><p>{writing.task}</p>
      <h3>So gehst du vor</h3>
      <ol className="steps"><li>Markiere Empfänger, Anlass und Inhaltspunkte.</li>
        <li>Schreibe eine passende Einleitung, einen Hauptteil und einen klaren Schluss.</li>
        <li>Überprüfe Verbposition, Kasus und die Vollständigkeit deiner Antwort.</li></ol>
      <details><summary>Mustertext lesen</summary><p>{writing.model}</p></details>
    </section>
  </> : <Exercise id={id('write')} question={writing.task} model={writing.model} writing={day === 29 ? '50–70' : day === 30 ? '90–120' : '60–90'}/>;

  if (mod === 5) {
    const prompt = 'Übe mit mir auf Deutsch (A2–B1). Thema: ' + theme + '. Aufgabe: ' + speaking +
      ' Stelle jeweils nur eine Frage und warte auf meine Antwort. Frage spontan nach und korrigiere am Ende zwei meiner wichtigsten Fehler.';
    return <>
      <h2>{lesson ? 'Dein 50-Minuten-Training' : 'Sprechpraxis'}</h2>
      {lesson ? <ol className="steps">
        <li>Warm-up · 5 Min. · Lies die Redemittel laut.</li>
        <li>Freies Sprechen · 10 Min. · Antworte zuerst ohne Notizen.</li>
        <li>Spontane Fragen · 15 Min. · Frage nach Gründen und Beispielen.</li>
        <li>Rollenspiel · 10 Min. · Wechselt nach der ersten Runde die Rollen.</li>
        <li>Aussprache · 5 Min. · Wiederhole drei schwierige Sätze.</li>
        <li>Feedback · 5 Min. · Notiere zwei Verbesserungen.</li>
      </ol> : <CopyButton label="Sprechprompt kopieren" text={prompt}/>}
      <section className="card"><h3>Sprechaufgabe</h3><p>{speaking}</p>
        <h3>Redemittel</h3>{expressions.map(expression => <p className="lesson-example" key={expression}>{expression}</p>)}
      </section>
      {!lesson && <Exercise id={id('speak:notes')} question="Notiere eine spontane Frage, deine beste Antwort und einen Satz, den du verbessern möchtest."/>}
    </>;
  }

  if (lesson) return <>
    <h2>{day === 30 ? 'Dein Lernrückblick' : 'Dein persönliches Lernbuch'}</h2>
    <section className="card"><h3>{theme}</h3>
      {grammar.map((rule, index) => <details key={rule.question}>
        <summary>{topics[index]}</summary><p>{rule.explanation}</p><Arabic text={rule.arabic}/>
      </details>)}
      <details><summary>Wortschatz</summary><ul>{words.map(({word, arabic}) => <li key={word}>{word} · <span lang="ar" dir="rtl">{arabic}</span></li>)}</ul></details>
      <details><summary>Redemittel</summary>{expressions.map(expression => <p key={expression}>{expression}</p>)}</details>
      <details><summary>Mustertext des Tages</summary><p>{writing.model}</p></details>
    </section>
    <section className="card"><h3>Mein Fehler</h3><MistakeNotes day={day}/></section>
    <button onClick={() => window.print()}>Als PDF drucken</button>
  </>;

  return <>
    <h2>{day >= 29 ? 'Abschlussfragen' : 'Mini-Test'}</h2>
    {grammar.map((_, index) => grammarTask(index, 'review'))}
    <Exercise id={id('review:word')} question={'Übersetze ins Deutsche: ' + words[words.length - 1].arabic + '.'}
      answers={[words[words.length - 1].word]}/>
    <Exercise id={id('review:read')} question={readings[0].question} model={readings[0].model}/>
    <Exercise id={id('review:apply')} question="Formuliere zwei eigene Sätze mit einem Wort und einem Redemittel des Tages."/>
  </>;
}
