import { useState } from 'react';
import { useRecord } from '../hooks';
import { words } from '../data/tag01';
import { Arabic } from './Exercise';

export default function Flashcards() {
  const record = useRecord('1:flashcards', '[]');
  const awarded = useRecord('1:flashcards:mastered', '[]');
  const [reviewQueue, setReviewQueue] = useState<number[]>();
  const [flip, setFlip] = useState(false);
  const [streak, setStreak] = useState(0);

  function parse(value: string): unknown[] {
    try {
      const data: unknown = JSON.parse(value);
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }
  const saved = parse(record.value);
  const ratings = words.map((_, i) => saved[i] === 1 || saved[i] === -1 ? saved[i] : 0);
  const mastered = new Set([
    ...parse(awarded.value).filter((item): item is number => typeof item === 'number' && Number.isInteger(item) && item >= 0 && item < words.length),
    ...ratings.flatMap((rating, i) => rating === 1 ? [i] : []),
  ]);
  const known = ratings.filter(rating => rating === 1).length;
  const difficult = ratings.flatMap((rating, i) => rating === -1 ? [i] : []);
  const index = reviewQueue ? reviewQueue[0] ?? -1 : ratings.indexOf(0);
  const xp = mastered.size * 10;
  function mark(rating: number) {
    if (index < 0) return;
    if (rating === 1) mastered.add(index);
    awarded.update(JSON.stringify([...mastered]));
    record.update(JSON.stringify(ratings.map((value, i) => index === i ? rating : value)));
    if (reviewQueue) setReviewQueue(reviewQueue.slice(1));
    setFlip(false);
    setStreak(rating === 1 ? streak + 1 : 0);
  }
  if (record.error || awarded.error) return <p role="alert">Die Karten konnten nicht geladen oder gespeichert werden.</p>;
  if (!record.ready || !awarded.ready) return <p>Flashcards werden geladen …</p>;
  return <>
    <p>{xp} XP · Level {1 + Math.floor(xp / 50)} · Serie: {streak} · {known}/{words.length} gelernt</p>
    {index < 0 ? <>
      <p>Lernrunde beendet. Gewusst: {known}. Schwierig: {difficult.length}. Trefferquote: {Math.round(known / words.length * 100)} %.</p>
      <div className="controls">
        <button disabled={!difficult.length} onClick={() => setReviewQueue(difficult)}>Schwierige Wörter wiederholen</button>
        <button onClick={() => {
          awarded.update(JSON.stringify([...mastered]));
          record.update('[]');
          setReviewQueue(undefined);
          setStreak(0);
        }}>Neu starten</button>
      </div>
    </> : <>
      <p>{reviewQueue ? 'Schwierige Wörter übrig: ' + reviewQueue.length : 'Karte ' + (index + 1) + ' / ' + words.length}</p>
      <button className="flashcard" onClick={() => setFlip(!flip)}>
        <strong>{flip ? words[index][3] : words[index][0]}</strong>
        <span>{flip ? words[index][2] + ' · ' + words[index][5] : words[index][1]}</span>
        <span>Karte umdrehen</span>
      </button>
      <Arabic key={index} text={words[index][4]}/>
      <div className="controls"><button onClick={() => mark(-1)}>Nicht gewusst</button><button onClick={() => mark(1)}>Gewusst</button></div>
    </>}
  </>;
}
