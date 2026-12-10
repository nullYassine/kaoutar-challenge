import { useEffect, useState } from 'react';
import { liveQuery } from 'dexie';
import { Link, Routes, Route, useParams } from 'react-router-dom';
import { BookOpen, BookText, ClipboardCheck, Headphones, Languages, Mic, PenLine } from 'lucide-react';
import Training from './components/Training';
import Settings from './components/Settings';
import Timer from './components/Timer';
import curriculum from './data/curriculum.json';
import { db } from './database/db';
import { useRecord } from './hooks';
import { boundedScore, grade } from './scoring';

const modules = [
  {name:'Grammatik', minutes:25, points:15, color:'#345ba4', icon:Languages},
  {name:'Wortschatz & Redemittel', minutes:15, points:10, color:'#7545b5', icon:BookOpen},
  {name:'Lesen', minutes:25, points:15, color:'#14785d', icon:BookText},
  {name:'Hören', minutes:35, points:15, color:'#087e9a', icon:Headphones},
  {name:'Schreiben', minutes:20, points:15, color:'#a35e13', icon:PenLine},
  {name:'Sprechen', minutes:50, points:25, color:'#b04470', icon:Mic},
  {name:'Tageszusammenfassung', minutes:10, points:5, color:'#5146a0', icon:ClipboardCheck},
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

function Home() {
  const records = useProgress();
  const completeCount = (day: number) => modules.filter((_, i) => records.get(day + ':' + i + ':complete') === 'yes').length;
  const completed = curriculum.filter(day => completeCount(day.day) === modules.length).length;
  const current = curriculum.find(day => completeCount(day.day) < modules.length)?.day;
  return <>
    <p className="eyebrow">DEIN WEG ZUM ERFOLG</p>
    <h1>30 Tage Challenge</h1>
    <p>A1++ → A2 | B1 Vorbereitung</p>
    <section className="card progress-card">
      <div><h2>Dein Fortschritt</h2><p>{completed} von 30 Tagen abgeschlossen</p><p>3 Stunden täglich · 90 geplante Lernstunden</p></div>
      <div className="ring" style={{background: 'conic-gradient(#16856b ' + completed / 30 * 360 + 'deg, #e5ecf3 0)'}}><strong>{Math.round(completed / 30 * 100)} %</strong></div>
    </section>
    {[0,7,14,21,28].map((start, week) => <section key={start} className="week">
      <h2>{week === 4 ? 'Final Challenge' : 'Woche ' + String(week + 1).padStart(2, '0')}</h2>
      <div className="grid">{curriculum.slice(start, start + 7).map(day => <Link
        className={'tile ' + (day.day === current ? 'current' : day.day % 7 === 0 || day.day >= 29 ? 'revision' : '')}
        key={day.day} to={'/tag/' + day.day}>
        <strong>Tag {String(day.day).padStart(2, '0')}</strong>{day.theme}
        <small>{completeCount(day.day) === modules.length ? '✓ Abgeschlossen' : completeCount(day.day) + ' / 7 Module'}</small>
      </Link>)}</div>
    </section>)}
  </>;
}

function Day() {
  const {day} = useParams();
  const entry = getDay(day);
  const records = useProgress();
  if (!entry) return <Missing/>;
  const completed = modules.filter((_, i) => records.get(entry.day + ':' + i + ':complete') === 'yes').length;
  return <>
    <Link to="/">← Alle Tage</Link>
    <p className="eyebrow">Tag {String(entry.day).padStart(2, '0')}</p>
    <h1>{entry.theme}</h1>
    <div className="card">
      <p>180 Minuten · 7 Module · 100 Punkte</p>
      <label>{completed} / 7 Module abgeschlossen <progress value={completed} max={7}/></label>
      <h2>Lernziele</h2>{entry.grammar.map(goal => <p key={goal}>{goal}</p>)}
    </div>
    {modules.map(({name, color, icon: Icon, minutes, points}, i) => <Link key={name} className="module"
      style={{borderColor: color}} to={'/tag/' + entry.day + '/modul/' + i}>
      <Icon aria-hidden="true"/><span><strong style={{color}}>{name}</strong><br/><small>{minutes} Min. · {points} Punkte</small></span>
      {records.get(entry.day + ':' + i + ':complete') === 'yes' && <small className="complete">✓ Abgeschlossen</small>}
    </Link>)}
    <Link to={'/tag/' + entry.day + '/ergebnis'}>Tagesergebnis →</Link>
  </>;
}

function Result() {
  const entry = getDay(useParams().day);
  const records = useProgress();
  if (!entry) return <Missing/>;
  const scores = modules.map((module, i) => boundedScore(records.get(entry.day + ':' + i + ':score'), module.points));
  const total = scores.reduce((a, b) => a + b, 0);
  return <>
    <Link to={'/tag/' + entry.day}>← Tag {entry.day}</Link>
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
    <form className="controls" onSubmit={event => {
      event.preventDefault();
      if (value === '' || boundedScore(value, maximum) !== Number(value)) return;
      score.update(value);
      setSaved(true);
    }}>
      <label>Selbsteinschätzung · maximal {maximum} Punkte <input required type="number" min="0" max={maximum}
        value={value} onChange={event => { setDraft(event.target.value); setSaved(false); }}/></label>
      <button disabled={!score.ready}>Punkte speichern</button>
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
  return <>
    <Link to={'/tag/' + day}>← Tag {day}</Link>
    <h1 style={{color: module.color}}>{module.name}</h1>
    <p>{module.minutes} Minuten · {module.points} Punkte</p>
    <Timer id={id + ':timer'} minutes={module.minutes}/>
    <div className="tabs" aria-label="Modulbereiche">{tabs.map((label, index) =>
      <button key={label} aria-pressed={index === tab} className={index === tab ? 'active' : ''} onClick={() => setTab(index)}>{label}</button>)}</div>
    <section className="card">
      <h2>{tabs[tab]}</h2>
      {tab === tabs.length - 1 ? <ModuleResult id={id} maximum={module.points} available={available}/> :
        day === 1 ? <Training mod={index} tab={tab}/> : <>
          <p>Inhalte in Vorbereitung.</p>
          {index === 0 && tab === 0 && getDay(String(day))?.grammar.map(goal => <h3 key={goal}>{goal}</h3>)}
        </>}
    </section>
    {tab < tabs.length - 1 && <button className="active" onClick={() => { setTab(tab + 1); window.scrollTo(0, 0); }}>{nextLabels[tabs[tab + 1]]} →</button>}
  </>;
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
  </Link><Link to="/lerndaten">Lerndaten</Link></header>
    <Routes><Route path="/" element={<Home/>}/><Route path="/tag/:day" element={<Day/>}/>
      <Route path="/tag/:day/modul/:mod" element={<Module/>}/><Route path="/tag/:day/ergebnis" element={<Result/>}/>
      <Route path="/lerndaten" element={<Settings/>}/><Route path="*" element={<Missing/>}/></Routes>
  </main>;
}
