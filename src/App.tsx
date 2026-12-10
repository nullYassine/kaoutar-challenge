import { useEffect, useState } from 'react';
import { liveQuery } from 'dexie';
import { Link, Routes, Route, useParams } from 'react-router-dom';
import { ChevronRight, House } from 'lucide-react';
import Training from './components/Training';
import Settings from './components/Settings';
import Timer from './components/Timer';
import curriculum from './data/curriculum.json';
import { db } from './database/db';
import { useRecord } from './hooks';
import { boundedScore, grade } from './scoring';

const modules = [
  {name:'Grammatik', minutes:25, points:15, color:'#345ba4'},
  {name:'Wortschatz & Redemittel', minutes:15, points:10, color:'#7545b5'},
  {name:'Lesen', minutes:25, points:15, color:'#14785d'},
  {name:'Hören', minutes:35, points:15, color:'#087e9a'},
  {name:'Schreiben', minutes:20, points:15, color:'#a35e13'},
  {name:'Sprechen', minutes:50, points:25, color:'#b04470'},
  {name:'Tageszusammenfassung', minutes:10, points:5, color:'#5146a0'},
];

function useProgress() {
  const [records, setRecords] = useState(new Map<string, string>());
  useEffect(() => {
    const subscription = liveQuery(() => db.records.toArray()).subscribe({
      next: rows => setRecords(new Map(rows.map(({key, value}) => [key, value]))),
      error: () => setRecords(new Map()),
    });
    return () => subscription.unsubscribe();
  }, []);
  return records;
}

function getDay(raw?: string) {
  return raw && /^\d{1,2}$/.test(raw) ? curriculum.find(day => day.day === Number(raw)) : undefined;
}

function numberLabel(value: number) {
  return String(value).padStart(2, '0');
}

function Home() {
  const records = useProgress();
  const completeCount = (day: number) => modules.filter((_, i) => records.get(day + ':' + i + ':complete') === 'yes').length;
  const completed = curriculum.filter(day => completeCount(day.day) === modules.length).length;
  const current = curriculum.find(day => completeCount(day.day) < modules.length)?.day;
  return <>
    <p className="eyebrow">DEIN WEG ZUM ERFOLG</p>
    <h1>30 Tage Challenge</h1>
    <p className="course-level">A1++ → A2 · B1 Vorbereitung</p>
    <section className="card progress-card">
      <div><h2>Dein Fortschritt</h2><p className="progress-count">{completed} / 30 Tage</p><small>3 h täglich · 90 h insgesamt</small></div>
      <div className="progress-ring" style={{background: 'conic-gradient(#16856b ' + completed / 30 * 360 + 'deg, #dcece5 0)'}}><strong>{Math.round(completed / 30 * 100)} %</strong></div>
    </section>
    {[0,7,14,21,28].map((start, week) => <section key={start} className="week">
      <h2>{week === 4 ? 'Final Challenge' : 'Woche ' + String(week + 1).padStart(2, '0')}</h2>
      <div className={week === 4 ? "grid final-grid" : "grid"}>{curriculum.slice(start, start + 7).map(day => <Link
        className={'tile ' + (day.day === current ? 'current' : day.day % 7 === 0 || day.day >= 29 ? 'revision' : '')}
        key={day.day} to={'/tag/' + day.day}>
        <strong><span className="sr-only">Tag </span>{numberLabel(day.day)}</strong><span>{day.theme}</span>
        {completeCount(day.day) === modules.length && <small>✓ Abgeschlossen</small>}
      </Link>)}</div>
    </section>)}
  </>;
}

function Day() {
  const {day} = useParams();
  const entry = getDay(day);
  const records = useProgress();
  if (!entry) return <Missing/>;
  const evaluated = modules.filter((_, i) => records.has(entry.day + ':' + i + ':score')).length;
  return <>
    <Link className="nav-button" to="/">← Alle Tage</Link>
    <p className="eyebrow">Tag {numberLabel(entry.day)} / 30</p>
    <h1>{entry.theme}</h1>
    <section className="card day-stats">
      <div><strong>180 Min.</strong><strong>7 Module</strong><strong>100 Punkte</strong></div>
      <progress aria-label="Bewertete Module" value={evaluated} max={7}/>
      <small>Bewertete Module{evaluated > 0 && ' · ' + evaluated + ' / 7'}</small>
    </section>
    <section className="card goals">
      <h2>Lernziele</h2>
      <ul>{entry.grammar.map(goal => <li key={goal}>{goal}</li>)}
        {entry.day === 1 && <li>Den Alltag selbstständig beschreiben</li>}
      </ul>
    </section>
    {modules.map(({name, color, minutes, points}, i) => <Link key={name} className="module"
      style={{'--accent': color} as React.CSSProperties} to={'/tag/' + entry.day + '/modul/' + i}>
      <span className="module-number" aria-hidden="true">{numberLabel(i + 1)}</span>
      <span className="module-label"><strong>{name}</strong><small>{minutes} Min. · {points} Punkte</small></span>
      {records.get(entry.day + ':' + i + ':complete') === 'yes' && <small className="complete">✓ Abgeschlossen</small>}
      <ChevronRight className="module-arrow" size={15} aria-hidden="true"/>
    </Link>)}
    <Link className="nav-button primary" to={'/tag/' + entry.day + '/ergebnis'}>Tagesergebnis</Link>
  </>;
}

function Result() {
  const entry = getDay(useParams().day);
  const records = useProgress();
  if (!entry) return <Missing/>;
  const scores = modules.map((module, i) => boundedScore(records.get(entry.day + ':' + i + ':score'), module.points));
  const total = scores.reduce((a, b) => a + b, 0);
  return <>
    <Link className="nav-button" to={'/tag/' + entry.day}>← Tag {numberLabel(entry.day)}</Link>
    <h1>Tagesergebnis</h1>
    <div className="card"><h2>{total} / 100 · {grade(total)}</h2>
      {modules.map((module, i) => <p key={module.name}>{module.name} · {scores[i]} / {module.points} {records.get(entry.day + ':' + i + ':complete') === 'yes' && '· ✓ Abgeschlossen'}</p>)}
    </div>
  </>;
}

function ModuleResult({id, maximum, available}: {id: string; maximum: number; available: boolean}) {
  const score = useRecord(id + ':score');
  const completion = useRecord(id + ':complete');
  const [draft, setDraft] = useState<string>();
  const [saved, setSaved] = useState(false);
  if (!available) return <p>Für dieses Modul fehlen noch geprüfte Lerninhalte.</p>;
  const value = draft ?? score.value;
  return <>
    <p>Vergleiche deine Antworten mit den Musterlösungen.</p>
    <form className="controls" onSubmit={event => {
      event.preventDefault();
      if (value === '' || boundedScore(value, maximum) !== Number(value)) return;
      score.update(value);
      setSaved(true);
    }}>
      <label>Selbsteinschätzung · maximal {maximum} Punkte <input required type="number" min="0" max={maximum}
        value={value} onChange={event => { setDraft(event.target.value); setSaved(false); }}/></label>
      <button type="submit" disabled={!score.ready}>Punkte speichern</button>
    </form>
    <p role="status">{saved && 'Punkte gespeichert.'}</p>
    <label><input type="checkbox" disabled={!completion.ready} checked={completion.value === 'yes'}
      onChange={event => completion.update(event.target.checked ? 'yes' : 'no')}/> Modul abgeschlossen</label>
    {(score.error || completion.error) && <p role="alert">Der Lernstand konnte nicht gespeichert werden.</p>}
  </>;
}

const nextLabels: Record<string, string> = {'Übungen':'Weiter zu Übungen', 'Flashcards':'Weiter zu Flashcards', 'Mini-Test':'Weiter zum Mini-Test', 'Ergebnis':'Weiter zum Ergebnis'};

function Workspace({day, index}: {day: number; index: number}) {
  const [tab, setTab] = useState(0);
  const module = modules[index];
  const id = day + ':' + index;
  const available = day === 1 && index !== 3;
  const tabs = index === 1 ? ['Lektion','Übungen','Flashcards','Ergebnis'] :
    index === 6 ? ['Zusammenfassung','Mini-Test','Ergebnis'] : ['Lektion','Übungen','Ergebnis'];
  return <div className="workspace" style={{'--accent': module.color} as React.CSSProperties}>
    <Link className="nav-button" to={'/tag/' + day}>← Tag {numberLabel(day)}</Link>
    <p className="eyebrow">Tag {numberLabel(day)} · Modul {numberLabel(index + 1)} / 07</p>
    <h1>{module.name}</h1>
    <div className="module-meta">
      <small>{module.minutes} Minuten · {module.points} Punkte</small>
      <Timer id={id + ':timer'} minutes={module.minutes}/>
    </div>
    <div className="tabs" aria-label="Modulbereiche">{tabs.map((label, index) =>
      <button key={label} aria-pressed={index === tab} className={index === tab ? 'active' : ''} onClick={() => setTab(index)}>{label}</button>)}</div>
    {tab === tabs.length - 1 ? <section className="card">
      <h2>Modulbewertung</h2><ModuleResult id={id} maximum={module.points} available={available}/>
    </section> : <div className="lesson-content">
      {day === 1 ? <Training mod={index} tab={tab}/> : <section className="card">
        <p>Vollständige Inhalte folgen.</p>
        {index === 0 && tab === 0 && getDay(String(day))?.grammar.map(goal => <h3 key={goal}>{goal}</h3>)}
      </section>}
    </div>}
    {tab < tabs.length - 1 && <button className="active lesson-next" onClick={() => { setTab(tab + 1); window.scrollTo(0, 0); }}>{nextLabels[tabs[tab + 1]]} →</button>}
  </div>;
}

function Module() {
  const {day, mod} = useParams();
  const entry = getDay(day);
  if (!entry || !mod || !/^[0-6]$/.test(mod)) return <Missing/>;
  return <Workspace key={entry.day + ':' + mod} day={entry.day} index={Number(mod)}/>;
}

function Missing() {
  return <><h1>Seite nicht gefunden</h1><Link to="/">← Alle Tage</Link></>;
}

export default function App() {
  return <main><header><Link to="/" className="brand">
    <svg aria-hidden="true" width="46" height="46" viewBox="0 0 46 46"><rect width="46" height="46" rx="12" fill="#233e70"/><path d="M14 12v22m13-22L15 24l12 10" fill="none" stroke="#fff" strokeWidth="3.5"/><path d="m30 29 4 4 6-8" fill="none" stroke="#4adea3" strokeWidth="2.5"/></svg>
    <span><strong>kaoutar.</strong><small>LEARNING STUDIO</small></span>
  </Link><Link className="nav-button" to="/"><House size={13} aria-hidden="true"/> Home</Link></header>
    <Routes><Route path="/" element={<Home/>}/><Route path="/tag/:day" element={<Day/>}/>
      <Route path="/tag/:day/modul/:mod" element={<Module/>}/><Route path="/tag/:day/ergebnis" element={<Result/>}/>
      <Route path="/lerndaten" element={<Settings/>}/><Route path="*" element={<Missing/>}/></Routes>
  </main>;
}
