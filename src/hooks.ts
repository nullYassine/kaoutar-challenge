import { useEffect, useState } from 'react';
import { load, save } from './database/db';

export function useRecord(key: string, initial = '') {
  const [value, setValue] = useState(initial);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    load(key).then(saved => {
      if (!active) return;
      setValue(saved ?? initial);
      setReady(true);
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [key, initial]);
  function update(next: string) {
    if (!ready) return;
    setValue(next);
    void save(key, next).catch(() => setError(true));
  }
  return { value, update, ready, error };
}
