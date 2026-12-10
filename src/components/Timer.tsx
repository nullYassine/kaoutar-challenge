import { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { useRecord } from '../hooks';

export default function Timer({id, minutes}: {id: string; minutes: number}) {
  const timer = useRecord(id, '0');
  const [now, setNow] = useState(Date.now);
  const [saved, timestamp] = timer.value.split(',');
  const stored = Math.max(0, Number(saved) || 0);
  const started = Number(timestamp) || undefined;
  const elapsed = stored + (started === undefined ? 0 : Math.max(0, Math.floor((now - started) / 1000)));
  useEffect(() => {
    if (started === undefined) return;
    const interval = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(interval);
  }, [started]);
  const remaining = Math.max(0, minutes * 60 - elapsed);
  const action = started !== undefined ? 'Pause' : stored ? 'Fortsetzen' : 'Start';
  const display = Math.floor(remaining / 60) + ':' + String(remaining % 60).padStart(2, '0');
  return <div className="timer">
    <button aria-label={action} disabled={!timer.ready} onClick={() => {
      if (started === undefined) {
        const time = Date.now();
        setNow(time);
        timer.update(stored + "," + time);
      } else {
        timer.update(String(stored + Math.floor((Date.now() - started) / 1000)));
      }
    }}>{started ? <Pause size={12} aria-hidden="true"/> : <Play size={12} fill="currentColor" aria-hidden="true"/>} {display}</button>
    {(stored > 0 || started !== undefined) && <button className="timer-reset" title="Timer zurücksetzen"
      aria-label="Timer zurücksetzen" disabled={!timer.ready} onClick={() => { timer.update('0'); }}>↺</button>}
    {remaining === 0 && <span>Die Lernzeit ist vorbei. Du kannst weiterarbeiten.</span>}
    {timer.error && <p role="alert">Die Lernzeit konnte nicht gespeichert werden.</p>}
  </div>;
}
