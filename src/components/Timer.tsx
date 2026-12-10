import { useEffect, useState } from 'react';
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
  return <div className="controls">
    <span aria-label="Verbleibende Zeit">{Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')} Min.</span>
    <button disabled={!timer.ready} onClick={() => {
      if (started === undefined) {
        const time = Date.now();
        setNow(time);
        timer.update(stored + "," + time);
      } else {
        timer.update(String(stored + Math.floor((Date.now() - started) / 1000)));
      }
    }}>{started !== undefined ? 'Pause' : stored ? 'Fortsetzen' : 'Start'}</button>
    <button disabled={!timer.ready} onClick={() => { timer.update('0'); }}>Timer zurücksetzen</button>
    {remaining === 0 && <span>Die Lernzeit ist vorbei. Du kannst weiterarbeiten.</span>}
    {timer.error && <p role="alert">Die Lernzeit konnte nicht gespeichert werden.</p>}
  </div>;
}
