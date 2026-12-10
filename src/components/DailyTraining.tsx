import { useEffect, useState } from 'react';
import { loadCourseDay, type CourseDay, type CourseExercise, type ModuleKey } from '../data/course';
import { useRecord } from '../hooks';
import Exercise, { Arabic, CopyButton } from './Exercise';
import Flashcards from './Flashcards';
import ListeningPlayer from './ListeningPlayer';

function draftKey(day: number, exercise: CourseExercise, module: ModuleKey) {
  // Preserve drafts where the course kept the same assignment.
  if (exercise.id === 'd01-g-ex001') return '1:grammar0';
  if (exercise.id === 'd01-w-task01') return '1:writing2';
  if (exercise.id === 'd01-h-ex001') return '1:listen:daily-routine';
  if (day > 1 && module === 'grammatik' && /-g-ex00[12]$/.test(exercise.id)) {
    return day + ':lesson:grammar:' + (Number(exercise.id.at(-1)) - 1);
  }
  if (day > 1 && module === 'schreiben') return day + ':lesson:write';
  if (day > 1 && module === 'hoeren' && exercise.id.endsWith('-h-ex001')) return day + ':lesson:listen:detail';
  return exercise.id;
}

function Exercises({day, module}: {day: CourseDay; module: ModuleKey}) {
  return <>{day.modules[module].exercises.map(exercise =>
    <Exercise key={exercise.id} id={draftKey(day.dayNumber, exercise, module)} question={exercise.questionDE}
      answers={exercise.correctAnswers} options={exercise.options} model={exercise.modelAnswerDE} explanation={exercise.explanationDE}
      instruction={exercise.instructionDE} instructionArabic={exercise.instructionAR} points={exercise.maxPoints}
      criteria={exercise.evaluationCriteriaDE} correction={exercise.correctionPromptDE}
      writing={module === 'schreiben' ? day.modules.schreiben.lesson.targetWordCount.join('–') : undefined}/>)}</>;
}

function Notes({id, label}: {id: string; label: string}) {
  const note = useRecord(id);
  return <>
    <label className="no-print">{label}<textarea rows={3} disabled={!note.ready} value={note.value}
      onChange={event => note.update(event.target.value)}/></label>
    <p className="print-only">{note.value}</p>
    {note.error && <p role="alert">Die Notiz konnte nicht gespeichert werden.</p>}
  </>;
}

export default function DailyTraining({dayNumber, module, tab}: {dayNumber: number; module: ModuleKey; tab: number}) {
  const [data, setData] = useState<CourseDay>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    loadCourseDay(dayNumber).then(day => { if (active) setData(day); }, () => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [dayNumber]);
  if (failed) return <p role="alert">Diese Lektion konnte nicht geladen werden. Lade die Seite erneut.</p>;
  if (!data) return <p role="status">Lerninhalte werden geladen …</p>;
  return <ModuleContent day={data} module={module} tab={tab}/>;
}

function ModuleContent({day, module, tab}: {day: CourseDay; module: ModuleKey; tab: number}) {
  const {grammatik, wortschatz, lesen, hoeren, schreiben, sprechen, tageszusammenfassung} = day.modules;
  const lesson = tab === 0;
  const exercises = <Exercises day={day} module={module}/>;
  if (module === 'grammatik') return lesson ? <>
    {grammatik.lesson.units.map((rule, index) => <section className="lesson-unit" key={rule.id}>
      <h2>Regel 0{index + 1} — {rule.titleDE}</h2>
      <div className="card">
        <h3>{index + 1}.1 Erklärung</h3><p>{rule.explanationDE}</p><Arabic text={rule.explanationAR}/>
        {rule.examples?.map(example => <div className="lesson-example" key={example.de}><p>{example.de}</p><Arabic text={example.ar}/></div>)}
        <div className="lesson-example"><p>{rule.exampleTaskDE}</p><p><strong>Lösung:</strong> {rule.exampleSolutionDE}</p></div>
      </div>
    </section>)}
  </> : <><h2>Grammatiktraining</h2>{exercises}</>;

  if (module === 'wortschatz') {
    const {entries, redemittel, flashcards} = wortschatz.lesson;
    if (tab === 2) return <Flashcards day={day.dayNumber} words={flashcards.map(card => {
      const word = entries.find(entry => entry.id === card.entryId);
      return {front: card.frontDE, back: word?.definitionDE ?? card.backAR, arabic: card.backAR,
        form: word?.formDE, example: word?.exampleDE};
    })}/>;
    if (!lesson) return <><h2>Wörter und Redemittel anwenden</h2>{exercises}</>;
    return <>
      <h2>{entries.length} Wörter des Tages</h2>
      {entries.map((word, index) => <section className="card" key={word.id}>
        <small>WORT {String(index + 1).padStart(2, '0')}</small><h3>{word.termDE}</h3>
        {word.formDE && <p>{word.formDE}</p>}{word.definitionDE && <p>{word.definitionDE}</p>}
        {word.synonymsDE && <p><strong>Synonyme:</strong> {word.synonymsDE.join(', ')}</p>}
        <Arabic text={word.meaningAR}/>
        {word.exampleDE && <div className="lesson-example"><p>{word.exampleDE}</p>{word.exampleAR && <Arabic text={word.exampleAR}/>}</div>}
        {word.collocationsDE && <p><strong>Typische Verbindung:</strong> {word.collocationsDE.join(', ')}</p>}
      </section>)}
      <h2>{redemittel.length} Redemittel</h2>
      {redemittel.map(phrase => <section className="card" key={phrase.id}><h3>{phrase.expressionDE}</h3>
        {phrase.usageDE && <p>{phrase.usageDE}</p>}{phrase.exampleDE && <p>{phrase.exampleDE}</p>}
        {phrase.supportAR && <Arabic text={phrase.supportAR}/>}
      </section>)}
    </>;
  }

  if (module === 'lesen') return <>
    <h2>{lesson ? 'Lesetexte' : 'Leseverstehen'}</h2>
    {lesson && <ul className="steps">{lesen.lesson.readingStrategyDE.map(step => <li key={step}>{step}</li>)}</ul>}
    {lesen.lesson.texts.map((text, index) => lesson
      ? <section className="card" key={text.id}><small>TEXT 0{index + 1}</small><h3>{text.titleDE}</h3>
          <p className="reading-text">{text.textDE}</p><Arabic text={text.textAR}/></section>
      : <details className="card" key={text.id}><summary>{text.titleDE} erneut lesen</summary>
          <p className="reading-text">{text.textDE}</p><Arabic text={text.textAR}/></details>)}
    {!lesson && exercises}
  </>;

  if (module === 'hoeren') {
    const {resource, phases} = hoeren.lesson;
    return <>
      <h2>{lesson ? 'Hörtext des Tages' : 'Hörverstehen'}</h2>
      <section className="card"><h3>{resource.titleDE}</h3>
        <ListeningPlayer text={resource.transcriptDE} language={resource.playback.language}
          normalRate={resource.playback.normalRate} slowRate={resource.playback.slowRate}/>
        <p><a href={resource.practiceUrl}>Link zu dieser Hörlektion</a></p>
      </section>
      {lesson ? <ol className="steps">{phases.map(phase => <li key={phase.name}>
        <strong>{phase.name} · {phase.minutes} Min.</strong><p>{phase.taskDE}</p></li>)}</ol> : exercises}
      {lesson && <section className="card">
        <h3>Zusätzliches Hörmaterial</h3>
        {resource.externalEpisode && <>
          <a href={resource.externalEpisode.url} target="_blank" rel="noreferrer">{resource.externalEpisode.titleDE} auf YouTube</a>
          <iframe title={resource.externalEpisode.titleDE} src={resource.externalEpisode.embedUrl} loading="lazy" allowFullScreen/>
          <p>Die Übungen oben beziehen sich auf den Hörtext des Tages.</p>
        </>}
        <p><a href={resource.playlistUrl} target="_blank" rel="noreferrer">YouTube-Playlist öffnen</a></p>
      </section>}
    </>;
  }

  if (module === 'schreiben') return lesson ? <>
    <h2>Schreibtraining</h2>
    <section className="card"><h3>Aufgabe</h3><p>{schreiben.lesson.assignmentDE}</p>
      <p>Ziel: {schreiben.lesson.targetWordCount.join('–')} Wörter</p>
      <ol className="steps">{schreiben.lesson.stepsDE.map(step => <li key={step}>{step}</li>)}</ol>
      <details><summary>Mustertext lesen</summary><p className="reading-text">{schreiben.lesson.modelTextDE}</p></details>
    </section>
  </> : <><h2>Schreibaufgabe</h2>{exercises}</>;

  if (module === 'sprechen') return <>
    <h2>{lesson ? 'Dein 50-Minuten-Training' : 'Sprechpraxis'}</h2>
    {lesson ? <>
      <ol className="steps">{sprechen.lesson.phases.map(phase => <li key={phase.name}>{phase.name} · {phase.minutes} Min.</li>)}</ol>
      <section className="card"><h3>Warm-up</h3>{sprechen.lesson.warmupQuestionsDE.map(question => <p key={question}>{question}</p>)}
        <h3>Rollenspiel</h3><p>{sprechen.lesson.roleplayDE}</p>
        <h3>Aussprache</h3>{sprechen.lesson.pronunciationDE.map(line => <p key={line}>{line}</p>)}
      </section>
    </> : <>
      <ul className="steps">{sprechen.lesson.spontaneousQuestions.map(question => <li key={question.id}>
        {question.questionDE}<details><summary>Vertiefungsfrage</summary><p>{question.followUpDE}</p></details>
      </li>)}</ul>
      {exercises}<CopyButton label="Sprechprompt kopieren" text={sprechen.lesson.voicePromptDE}/>
    </>}
  </>;

  if (!lesson) return <><h2>Mini-Test</h2>{exercises}</>;
  const review = tageszusammenfassung.lesson;
  return <>
    <h2>Dein persönliches Lernbuch</h2>
    <section className="card"><h3>{day.themeDE}</h3>
      {grammatik.lesson.units.filter(rule => review.keyRules.includes(rule.id)).map(rule =>
        <details key={rule.id}><summary>{rule.titleDE}</summary><p>{rule.explanationDE}</p><Arabic text={rule.explanationAR}/></details>)}
      <details><summary>Wortschatz</summary><ul>{wortschatz.lesson.entries.filter(word => review.vocabularyReview.includes(word.id)).map(word =>
        <li key={word.id}>{word.termDE} · <span lang="ar" dir="rtl">{word.meaningAR}</span></li>)}</ul></details>
      <details><summary>Redemittel</summary>{wortschatz.lesson.redemittel.filter(phrase => review.redemittelReview.includes(phrase.id)).map(phrase =>
        <p key={phrase.id}>{phrase.expressionDE}</p>)}</details>
      <h3>Mustertext des Tages</h3><p className="reading-text">{review.revisionTextDE}</p>
      {review.revisionTextAR && <Arabic text={review.revisionTextAR}/>}
    </section>
    <section className="card"><h3>Mein Fehler</h3>{review.errorJournalFields.map((label, index) =>
      <Notes key={label} id={day.dayNumber === 1 && index < 3
        ? ['1:journal:mistake', '1:journal:version', '1:journal:reason'][index]
        : day.dayNumber + ':review:notes' + (index === 0 ? '' : ':' + index)} label={label}/>)}</section>
    <button onClick={() => window.print()}>Als PDF drucken</button>
  </>;
}
