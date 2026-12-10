import { useState } from 'react';
import { Link } from 'react-router-dom';
import { db, exportProgress, restoreProgress } from '../database/db';

export default function Settings() {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setMessage('');
    try {
      await action();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Die Aktion ist fehlgeschlagen.');
    } finally {
      setBusy(false);
    }
  }
  async function download() {
    const url = URL.createObjectURL(new Blob([await exportProgress()], {type: 'application/json'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'kaoutar-lernstand.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage('Sicherung erstellt.');
  }
  return <section className="card">
    <Link to="/">← Alle Tage</Link>
    <h1>Lerndaten</h1>
    <p>Dein Lernstand bleibt in diesem Browser. Mit einer JSON-Sicherung kannst du ihn auf ein anderes Gerät übertragen.</p>
    <div className="controls">
      <button disabled={busy} onClick={() => void run(download)}>Sicherung herunterladen</button>
      <label>Sicherung wiederherstellen <input type="file" accept=".json,application/json" disabled={busy} onChange={event => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (file && window.confirm('Den aktuellen Lernstand durch diese Sicherung ersetzen?')) {
          void run(async () => {
            await restoreProgress(await file.text());
            setMessage('Lernstand wiederhergestellt.');
          });
        }
      }}/></label>
      <button disabled={busy} onClick={() => {
        if (window.confirm('Alle Lerndaten in diesem Browser löschen?')) {
          void run(async () => {
            await db.records.clear();
            setMessage('Lernstand zurückgesetzt.');
          });
        }
      }}>Lernstand zurücksetzen</button>
    </div>
    <p role="status">{message}</p>
  </section>;
}
