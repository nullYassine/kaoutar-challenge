import Dexie, { type Table } from 'dexie';
interface Entry {key:string;value:string}
class LearningDB extends Dexie {records!:Table<Entry,string>;constructor(){super('kaoutar-learning');this.version(1).stores({records:'key'});}}
export const db=new LearningDB();
export async function save(key:string,value:string){await db.records.put({key,value})}
export async function load(key:string){return (await db.records.get(key))?.value}
