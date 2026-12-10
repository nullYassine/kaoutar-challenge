import Dexie, { type Table } from 'dexie';
interface Entry {key:string;value:string}
class LearningDB extends Dexie {records!:Table<Entry,string>;constructor(){super('kaoutar-learning');this.version(1).stores({records:'key'});}}
export const db=new LearningDB();
export async function save(key:string,value:string){await db.records.put({key,value})}
export async function load(key:string){return (await db.records.get(key))?.value}

export async function exportProgress() {
  const records = await db.records.toArray();
  return JSON.stringify({version: 1, records}, null, 2);
}

export async function restoreProgress(json: string) {
  const backup: unknown = JSON.parse(json);
  if (!backup || typeof backup !== 'object' || !('version' in backup) ||
      backup.version !== 1 || !('records' in backup) || !Array.isArray(backup.records)) {
    throw new Error('Ungültiges Sicherungsformat.');
  }
  const records: Entry[] = [];
  const keys = new Set<string>();
  for (const record of backup.records) {
    if (!record || typeof record.key !== 'string' || !record.key ||
        typeof record.value !== 'string' || keys.has(record.key)) {
      throw new Error('Ungültiger oder doppelter Eintrag.');
    }
    keys.add(record.key);
    records.push({key: record.key, value: record.value});
  }
  await db.transaction('rw', db.records, async () => {
    await db.records.clear();
    await db.records.bulkAdd(records);
  });
}
