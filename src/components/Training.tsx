import Exercise, { Arabic, CopyButton } from './Exercise';
import Flashcards from './Flashcards';
import ListeningPlayer from './ListeningPlayer';
import { useRecord } from '../hooks';
import { words, rules, texts, grammarQuestions, speaking } from '../data/tag01';
import { dailyModel, dailyModelArabic, expressions, pronunciation, readingArabic, rolePlay, vocabularyExamples, writingAssignment } from '../data/tag01Supplement';

function questions(items: readonly string[][], group: string) {
  return items.map(([question, model], i) => <Exercise key={group + i} id={'1:' + group + i} question={question} model={model}/>);
}

const grammarExercises = [
  ['Morgens lerne ich Deutsch.'],
  ['Am Sonntag treffe ich Freunde.'],
  ['Danach gehe ich zur Arbeit.'],
  ['stehe auf', 'stehe … auf'],
  ['bereitet vor', 'bereitet … vor'],
  ['besucht'],
  ['Ich muss heute einkaufen.'],
  ['Um acht Uhr fängt der Kurs an.'],
];

function LessonTable({columns, rows}: {columns: string[]; rows: string[][]}) {
  return <table className="lesson-table">
    <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
    <tbody>{rows.map(row => <tr key={row[0]}>{row.map((cell, index) => <td key={index}>{cell}</td>)}</tr>)}</tbody>
  </table>;
}

function GrammarLesson() {
  return <>
    {rules.map((rule, i) => <section className="lesson-unit" key={rule.title}>
      <h2>Regel 0{i + 1} — {rule.title}</h2>
      <div className="card">
      <h3>{i + 1}.1 Erklärung</h3><p>{rule.de}</p><Arabic text={rule.ar}/>
      {i === 0
        ? <LessonTable columns={['Position 1', 'Verb', 'Rest']} rows={[
          ['Ich', 'lerne', 'jeden Morgen Deutsch.'],
          ['Jeden Morgen', 'lerne', 'ich Deutsch.'],
        ]}/>
        : <LessonTable columns={['Trennbar', 'Nicht trennbar']} rows={[
          ['aufstehen', 'verstehen'], ['anfangen', 'besuchen'], ['einkaufen', 'verkaufen'], ['anrufen', 'bekommen'],
        ]}/>}
      {rule.examples.map((example, j) => <div className="lesson-example" key={example}><p>{example}</p><Arabic text={rule.translations[j]}/></div>)}
      {i === 0 ? <>
        <h3>Regel 1.1 · Verbposition</h3><p>Das Verb steht in Position zwei. Eine Wortgruppe kann gemeinsam auf Position eins stehen. „Nach dem Unterricht“ zählt als eine Position.</p>
        <h3>Regel 1.2 · Inversion</h3><p>Zeitangabe + finites Verb + Subjekt. Beispiel: Nach dem Unterricht gehe ich zur Arbeit.</p>
        <h3>Regel 1.3 · Satzklammer</h3><p>Das finite Verb eröffnet die Klammer. Das Präfix oder der Infinitiv steht am Ende: „Ich stehe früh auf.“ „Ich muss früh aufstehen.“</p>
        <Arabic text="في الجملة الخبرية يحتل الفعل المصرف الموقع الثاني. يمكن أن تشغل مجموعة كلمات موقعًا واحدًا. إذا بدأت الجملة بظرف زمان، يأتي الفعل ثم الفاعل. ويأتي الجزء الثاني من الفعل في نهاية الجملة، مثل البادئة المنفصلة أو المصدر بعد فعل ناقص."/>
        <h3>Merke dir</h3><p>Position 2 bezeichnet das zweite Satzglied. „Jeden Morgen“ gehört zusammen.</p>
        <p className="feedback-incorrect">✗ Morgens ich lerne Deutsch.</p>
        <p className="feedback-correct">✓ Morgens lerne ich Deutsch.</p>
      </> : <>
        <h3>Regel 2.1 · Trennbare Präfixe</h3><p>Auf-, an-, ein-, mit- und zurück- sind oft betont und trennbar. „Ich rufe dich an.“ In Ja/Nein-Fragen steht das finite Verb zuerst: „Rufst du mich an?“</p>
        <h3>Regel 2.2 · Konjugation</h3><p>Aufstehen: ich stehe auf, du stehst auf, er steht auf, wir stehen auf, ihr steht auf, sie stehen auf. Anfangen wechselt bei du und er den Vokal: du fängst an, er fängt an.</p>
        <h3>Regel 2.3 · Modalverben und Besonderheiten</h3><p>Mit einem Modalverb bleibt der Infinitiv zusammen: „Ich kann mitkommen.“ Manche Präfixe können je nach Betonung und Bedeutung trennbar oder untrennbar sein, etwa um- in „Ich fahre das Schild um“ und „Ich umfahre die Baustelle“.</p>
        <Arabic text="تنفصل البادئة المشددة في الجملة الرئيسية وتأتي في آخرها. في سؤال نعم أو لا يبدأ السؤال بالفعل المصرف. مع الفعل الناقص تبقى البادئة متصلة بالمصدر. بعض البادئات، مثل um، تتغير قابلية فصلها بحسب النبر والمعنى."/>
        <p><strong>Merke dir</strong> „Ich besuche einen Kurs.“ Be- bleibt am Verb. „Ich muss früh aufstehen.“ Auf- bleibt beim Infinitiv.</p>
      </>}
      </div>
    </section>)}
  </>;
}

function VocabularyLesson() {
  return <>
    <h2>{words.length} Wörter des Tages</h2>
    {words.map(([word, form, synonyms, definition, translation, example], i) => <section className="card" key={word}>
      <small>WORT {String(i + 1).padStart(2, '0')}</small><h3>{word}</h3><small>{i < 5 ? 'Nomen · ' : i < 10 ? 'Verb · Perfekt: ' : ''}{form}</small>
      <p>{definition}</p><p><strong>Synonyme:</strong> {synonyms}</p>
      <Arabic text={translation}/>
      <div className="lesson-example"><p>{example}</p><Arabic text={vocabularyExamples[i][0]}/></div>
      <p><strong>Typische Verbindung</strong> {vocabularyExamples[i][1]}</p>
    </section>)}
    <h3>Redemittel</h3>
    {expressions.map(([label, use, sample, translation]) => <section className="card" key={label}>
      <strong>{label}</strong><p>{use}</p><p>{sample}</p><Arabic text={translation}/>
    </section>)}
  </>;
}

function Reading({lesson}: {lesson: boolean}) {
  if (lesson) return <>{texts.map((text, i) => <section key={text.title}>
    <div className="card"><small>TEXT {String(i + 1).padStart(2, '0')}</small><h3>{text.title}</h3>
      <p className="reading-text">{text.text}</p><Arabic text={readingArabic[i]}/>
    </div><h3>Übungen zu Text {i + 1}</h3>{questions(text.questions, 'reading' + i + '-')}
  </section>)}</>;
  return <>
    <Exercise id="1:reading-global" question="Was ist das Hauptthema von Noras Text?" options={['Ein Arbeitstag mit Deutschkurs', 'Eine Reise nach Deutschland', 'Ein Einkauf am Sonntag']} answers={['Ein Arbeitstag mit Deutschkurs']} explanation="Der Text begleitet Nora vom Frühstück bis zum Feierabend."/>
    <Exercise id="1:reading-true" question="Lisa arbeitet am Samstag." options={['Richtig', 'Falsch']} answers={['Richtig']} explanation="Sie arbeitet von Montag bis Samstag bis 18 Uhr."/>
    <Exercise id="1:reading-mc" question="Welche Alternative bietet Lisa an?" options={['Ein Treffen am Nachmittag', 'Ein Treffen am Samstag', 'Ein Telefonat am Abend']} answers={['Ein Treffen am Nachmittag']}/>
    {questions([
      ['Findest du Noras Alltag anstrengend? Warum?', 'Ja, weil sie vormittags lernt und bis neun Uhr abends arbeitet.'],
      ['Welche Gemeinsamkeiten gibt es zwischen deinem Alltag und Noras Alltag?', 'Wie Nora lerne ich nach der Arbeit manchmal noch Deutsch.'],
      ['Fasse Noras Tagesablauf in drei bis vier Sätzen zusammen.', 'Nora steht früh auf und besucht einen Deutschkurs. Danach arbeitet sie in einem Bekleidungsgeschäft. Abends lernt sie manchmal noch Deutsch. Sonntags ruht sie sich aus oder trifft Freunde.'],
    ], 'mixed')}
  </>;
}

function Writing({lesson}: {lesson: boolean}) {
  if (!lesson) return <>
    <Exercise id="1:writing0" question="Korrigiere: Danach ich gehe zur Arbeit." answers={['Danach gehe ich zur Arbeit.']} explanation="Danach besetzt Position eins. Das konjugierte Verb folgt."/>
    <Exercise id="1:writing1" question="Verbinde: Ich arbeite viel. Ich habe wenig Freizeit." model="Ich arbeite viel. Deshalb habe ich wenig Freizeit."/>
    <Exercise id="1:writing2" question={writingAssignment} writing model={'Liebe Julia,\n\ndu möchtest wissen, wie ich meinen Alltag organisiere. Normalerweise stehe ich um sechs Uhr auf. Zuerst dusche ich und bereite mein Frühstück vor. Danach fahre ich zum Deutschkurs. Nach dem Unterricht gehe ich direkt zur Arbeit. Ich arbeite oft bis neun Uhr, deshalb bin ich abends manchmal müde. Zu Hause ruhe ich mich aus. Trotzdem versuche ich, noch ein bisschen Deutsch zu lernen. Am Sonntag habe ich frei und treffe meine Freunde. Wie sieht dein Tagesablauf aus?\n\nLiebe Grüße\nKaoutar'}/>
  </>;
  return <>
    <h3>Persönliche E-Mail</h3>
    <ol className="steps">
      <li><strong>Anrede.</strong> „Liebe Julia,“ passt zu einer Freundin. Nach dem Komma beginnt die nächste Zeile klein, außer das erste Wort ist ein Nomen oder ein Eigenname.</li>
      <li><strong>Einleitung.</strong> Sage, warum du schreibst. „Du möchtest wissen, wie ich meinen Alltag organisiere.“</li>
      <li><strong>Hauptteil.</strong> Erzähle in zeitlicher Reihenfolge. Beginne auch mit Zeitangaben wie „Nach dem Unterricht“, damit sich „ich“ am Satzanfang nicht ständig wiederholt.</li>
      <li><strong>Schluss.</strong> Stelle der anderen Person eine Frage. Setze nach „Liebe Grüße“ kein Komma.</li>
    </ol>
    <Arabic text="في رسالة شخصية لصديقة نبدأ بتحية مناسبة، ثم نوضح سبب الكتابة. نرتب الأحداث في الجزء الرئيسي ترتيبًا زمنيًا، وننوّع بدايات الجمل. نختم بسؤال ثم بتحية ختامية من دون فاصلة بعد عبارة التحية."/>
    <h3>Konnektoren</h3>
    <p>„Und“ ergänzt, „aber“ drückt einen Gegensatz aus. Beide können Hauptsätze verbinden. „Danach“ zeigt Reihenfolge, „deshalb“ eine Folge und „trotzdem“ eine unerwartete Folge. Beginnt ein Satz damit, folgt das finite Verb direkt.</p>
    <p>„Ich arbeite lange, aber ich lerne abends.“ · „Ich bin müde. Trotzdem lerne ich Deutsch.“</p>
    <Arabic text="تضيف und معلومة، بينما تعبّر aber عن تضاد. تدل danach على ترتيب الأحداث وdeshalb على النتيجة وtrotzdem على نتيجة غير متوقعة. إذا جاءت إحدى الكلمات الثلاث في بداية الجملة، يليها الفعل المصرف مباشرة."/>
  </>;
}

function Speaking({lesson}: {lesson: boolean}) {
  const phases = ['Warm-up · 5 Min.', 'Freies Sprechen · 10 Min.', 'Spontanes Gespräch · 15 Min.', 'Rollenspiel · 10 Min.', 'Aussprache · 5 Min.', 'Feedback · 5 Min.'];
  const prompt = ['Trainiere mit mir Deutsch auf A2–B1-Niveau zum Thema Alltag und Gewohnheiten.',
    'Beginne mit einer leichten Frage. Stelle immer nur eine Frage und warte auf meine Antwort. Frage natürlich nach und passe das Niveau an.',
    phases.join('\n'), 'Bitte mich, meinen Alltag frei zu beschreiben. Nutze anschließend diese Fragen:', speaking.join('\n'),
    'Rollenspiel: ' + rolePlay, 'Aussprache: ' + pronunciation.join(' '),
    'Korrigiere die wichtigsten Fehler auf Deutsch und Arabisch. Gib korrigierte Sätze und drei Lernziele.',
    'Bewerte Flüssigkeit /5, Grammatik /4, Wortschatz /4, Aussprache /4, Spontaneität /4 und Interaktion /4. Behandle Aussprachefeedback als Näherung.'].join('\n\n');
  return <>
    {lesson ? <><h2>Dein 50-Minuten-Training</h2><ol className="steps">{phases.map(phase => <li key={phase}>{phase}</li>)}</ol>
      <p>Beschreibe zuerst deinen Morgen frei. Antworte im Gespräch mit einem Grund und einem Beispiel.</p>
    </> : <ol className="steps">{speaking.map(question => <li key={question}>{question}</li>)}</ol>}
    <h3>Rollenspiel</h3><p>{rolePlay}</p>
    <p>Wie wäre es, wenn wir …? · Das klingt gut! · Leider passt mir das nicht. · Können wir uns später treffen? · Dann machen wir das so.</p>
    <h3>Aussprache</h3>{pronunciation.map(sentence => <p key={sentence}>{sentence}</p>)}
    <p>Kopiere den Prompt und öffne ihn separat in ChatGPT Voice.</p>
    <CopyButton text={prompt} label="Sprechprompt kopieren"/>
  </>;
}

const goals = ['Verb auf Position zwei setzen', 'Trennbare Verben richtig verwenden', 'Den eigenen Alltag beschreiben', 'Uhrzeiten und Aktivitäten aus einem Text verstehen', 'Eine persönliche E-Mail schreiben', 'Ein Treffen mündlich planen'];

function Goal({goal, i}: {goal: string; i: number}) {
  const record = useRecord('1:goal:' + i);
  return <label className="option"><input type="checkbox" disabled={!record.ready} checked={record.value === 'yes'}
    onChange={event => record.update(event.target.checked ? 'yes' : 'no')}/> {goal}</label>;
}

function Journal() {
  const mistake = useRecord('1:journal:mistake');
  const version = useRecord('1:journal:version');
  const reason = useRecord('1:journal:reason');
  const fields = [
    {record: mistake, label: 'Mein Fehler'},
    {record: version, label: 'Richtige Version'},
    {record: reason, label: 'Warum ist das falsch?'},
  ];
  return <section><h3>Fehlerjournal</h3>
    {fields.map(({record, label}) => <div key={label}><label className="no-print">{label}<textarea disabled={!record.ready}
      value={record.value} onChange={event => record.update(event.target.value)}/></label>
      <p className="print-only"><strong>{label}</strong> {record.value}</p></div>)}
  </section>;
}

function DaySummary({lesson}: {lesson: boolean}) {
  const scores = Array.from({length: 7}, (_, i) => i);
  if (lesson) return <>
    <h2>Dein persönliches Lernbuch</h2>
    <h3>Tag 01 · Alltag und Gewohnheiten</h3>
    <h3>Lernziel-Check</h3>{goals.map((goal, i) => <Goal key={goal} goal={goal} i={i}/>)}
    <GrammarLesson/>
    <h3>Wörter und Redemittel</h3>{words.map(word => <p key={word[0]}>{word[0]} · {word[2]}</p>)}
    {expressions.map(expression => <p key={expression[0]}>{expression[0]} {expression[2]}</p>)}
    <h3>Lesen, Hören, Schreiben und Sprechen</h3>
    <p>Nora verbindet ihren Deutschkurs mit der Arbeit. Lisa schlägt ein Treffen am Sonntag vor. Beim Hören kannst du zuerst das Thema, dann die Details festhalten. In einer persönlichen E-Mail helfen Zeitangaben beim Ordnen der Ereignisse. Beim Sprechen kannst du eine kurze Antwort mit einem Grund und einem Beispiel erweitern.</p>
    <h3>Modelltext</h3><p className="reading-text">{dailyModel}</p><Arabic text={dailyModelArabic}/>
    <Journal/><h3>Ergebnisse</h3>{scores.map((i) => <SummaryScore key={i} index={i}/>)}
    <button onClick={() => window.print()}>Zusammenfassung drucken / als PDF speichern</button>
  </>;
  return <>
    <Exercise id="1:mini0" question="Ordne: morgens / ich / Deutsch / lerne." answers={['Morgens lerne ich Deutsch.']}/>
    <Exercise id="1:mini1" question="Übersetze ins Deutsche: بانتظام." answers={['regelmäßig']}/>
    <Exercise id="1:mini2" question="Ergänze: Ich versuche, jeden Tag Deutsch ___." answers={['zu lernen']}/>
    {questions([['Warum lernt Nora Deutsch?', 'Sie möchte in Deutschland arbeiten.'], ['Schreibe zwei Sätze mit trennbaren Verben.', 'Ich stehe früh auf. Dann bereite ich mein Frühstück vor.']], 'mini-open')}
  </>;
}

function SummaryScore({index}: {index: number}) {
  const record = useRecord('1:' + index + ':score');
  const labels = ['Grammatik', 'Wortschatz', 'Lesen', 'Hören', 'Schreiben', 'Sprechen', 'Mini-Test'];
  const maximum = [15, 10, 15, 15, 15, 25, 5];
  return <p>{labels[index]} · {record.value || '—'} / {maximum[index]}</p>;
}

export default function Training({mod, tab}: {mod: number; tab: number}) {
  const lesson = tab === 0;
  if (mod === 0) return lesson ? <GrammarLesson/> : <>
    {grammarQuestions.slice(0, 8).map(([question, model], i) => <Exercise key={i} id={'1:grammar' + i}
      question={i === 3 || i === 4 ? question + ' Schreibe beide Teile in der richtigen Reihenfolge.' : question}
      model={model} answers={grammarExercises[i]} explanation="Beachte die Position des konjugierten Verbs und eines trennbaren Präfixes."/>)}
    <Exercise id="1:grammar8" question="Schreibe fünf Sätze über deinen Morgen. Verwende verschiedene Satzanfänge, drei trennbare und ein untrennbares Verb." model="Morgens stehe ich um sechs Uhr auf. Zuerst bereite ich mein Frühstück vor. Danach räume ich die Küche auf. Um acht Uhr besuche ich einen Deutschkurs. Nach dem Unterricht gehe ich zur Arbeit."/>
  </>;
  if (mod === 1) return tab === 2 ? <Flashcards/> : lesson ? <VocabularyLesson/> : <>
    {[
      ['Das Ende des Arbeitstages heißt …', 'Feierabend', 'Erholung', 'Freizeit'],
      ['Was bedeutet „gleichzeitig“?', 'zur selben Zeit', 'am nächsten Tag', 'mit Verspätung'],
      ['Welche Tätigkeit passt zu „Aufgaben erledigen“?', 'Aufgaben abschließen', 'Aufgaben vergessen', 'Aufgaben verteilen'],
      ['Was passt zu „pünktlich“?', 'zur vereinbarten Zeit', 'eine Stunde später', 'nur am Wochenende'],
    ].map(([question, right, a, b], i) => <Exercise key={question} id={'1:vocab-mc' + i} question={question}
      answers={[right]} options={i % 2 ? [a, b, right] : [right, a, b]}/>)}
    {[
      ['Das Ende des Arbeitstages heißt …', 'Feierabend'],
      ['Ich muss mein Frühstück …', 'vorbereiten'],
      ['Ich komme nie zu spät. Ich bin …', 'pünktlich'],
      ['Ich arbeite und lerne zur selben Zeit. Ich mache beides …', 'gleichzeitig'],
    ].map(([question, answer], i) => <Exercise key={question} id={'1:vocab' + i} question={question} answers={[answer]}/>)}
    {questions([['Schreibe einen Satz mit verbringen.', 'Ich verbringe Zeit mit Freunden.'],
      ['Beschreibe eine Gewohnheit mit „normalerweise“.', 'Normalerweise lese ich abends.']], 'vocab-open')}
  </>;
  if (mod === 2) return <Reading lesson={lesson}/>;
  if (mod === 3) return <>
    <h2>{lesson ? 'Podcast des Tages' : 'Hörverstehen'}</h2><h3>Ein Tag in Deutschland</h3>
    <p>Slow German · A2–B1. Die Folge stammt aus der ausgewählten Playlist. Die Detailaufgaben und Lösungen werden noch geprüft.</p>
    <iframe title="Ein Tag in Deutschland – Slow German" src="https://www.youtube-nocookie.com/embed/-VUEmiyK-co"
      loading="lazy" allow="encrypted-media; picture-in-picture" allowFullScreen/>
    <a href="https://www.youtube.com/watch?v=-VUEmiyK-co" target="_blank" rel="noreferrer">Folge auf YouTube öffnen</a>
    {lesson && <section className="card"><h3>Dein Hörtraining</h3>
      <ol className="steps"><li>Vorbereitung · 3 Min.</li><li>Globales Hören · 7 Min.</li>
        <li>Detailverstehen · 8 Min.</li><li>Shadowing · 12 Min.</li><li>Zusammenfassung · 5 Min.</li></ol>
      <Arabic text="ابدئي بالتحضير، ثم استمعي للفكرة العامة. استمعي مرة أخرى للتفاصيل، ثم كرري مقطعًا قصيرًا بصوت عالٍ. في النهاية لخصي ما سمعتِه."/>
    </section>}
    <section className="card">
      <h3>Hörübung · Eine Änderung im Tagesablauf</h3>
      <ListeningPlayer text="Hallo Lina, heute fängt mein Deutschkurs erst um zehn Uhr an. Deshalb gehe ich um acht Uhr einkaufen. Nach dem Kurs fahre ich direkt zur Arbeit. Heute mache ich schon um sieben Uhr Feierabend."/>
      {!lesson && <Exercise id="1:listen:daily-routine" question="Wann beginnt der Kurs und was macht die Person vorher?"
        model="Der Kurs beginnt um zehn Uhr. Um acht Uhr geht die Person einkaufen."/>}
    </section>
    {!lesson && questions([['Höre zuerst auf das Thema. Worum geht es in dem Ausschnitt?'], ['Welche Aktivitäten werden erwähnt?'],
      ['Wähle einen kurzen Ausschnitt aus. Höre ihn erneut und sprich direkt nach. Welche Wörter sind schwierig?'],
      ['Fasse den gehörten Ausschnitt in drei Sätzen zusammen.']], 'listen')}
  </>;
  if (mod === 4) return <Writing lesson={lesson}/>;
  if (mod === 5) return <Speaking lesson={lesson}/>;
  return <DaySummary lesson={lesson}/>;
}
