import { useEffect, useState } from 'react';

export default function ListeningPlayer({text, language = 'de-DE', normalRate = .92, slowRate = .72}: {text: string; language?: string; normalRate?: number; slowRate?: number}) {
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const [slow, setSlow] = useState(false);

  useEffect(() => () => { synth?.cancel(); }, [synth]);

  function play() {
    if (!synth) return;
    if (playing) {
      synth.cancel();
      setPlaying(false);
      return;
    }
    const clip = new SpeechSynthesisUtterance(text);
    clip.lang = language;
    clip.voice = synth.getVoices().find(voice => voice.lang.toLowerCase().startsWith(language.split('-')[0].toLowerCase())) ?? null;
    clip.rate = slow ? slowRate : normalRate;
    clip.onend = () => setPlaying(false);
    clip.onerror = event => {
      if (event.error !== 'canceled' && event.error !== 'interrupted') setError(true);
      setPlaying(false);
    };
    setError(false);
    setPlaying(true);
    synth.speak(clip);
  }

  return <>
    <p>Hörtext mit der deutschen Vorlesestimme deines Browsers.</p>
    {synth ? <div className="controls">
      <button onClick={play}>{playing ? 'Wiedergabe stoppen' : 'Hörtext abspielen'}</button>
      <label><input type="checkbox" checked={slow} disabled={playing} onChange={event => setSlow(event.target.checked)}/> Langsamer</label>
    </div> : <p>Dieser Browser unterstützt keine Sprachausgabe.</p>}
    {error && <p role="status">Die Sprachausgabe ist auf diesem Gerät gerade nicht verfügbar. Du kannst das Transkript lesen.</p>}
    <details><summary>Transkript anzeigen</summary><p>{text}</p></details>
  </>;
}
