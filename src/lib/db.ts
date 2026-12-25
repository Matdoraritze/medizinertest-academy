/** Schlanker IndexedDB-Zugriff. Fehlt IndexedDB (z. B. privater Modus), arbeitet die App im Arbeitsspeicher weiter. */
export const STORES = ['kv', 'attempts', 'sessions', 'exams', 'review', 'days'] as const;
export type Store = (typeof STORES)[number];
const NAME = 'medizinertest-academy', VERSION = 1;
let conn: Promise<IDBDatabase | null> | undefined;
export let persistent = true;
const mem = Object.fromEntries(STORES.map(s => [s, new Map<IDBValidKey, unknown>()])) as Record<Store, Map<IDBValidKey, unknown>>;

function open(): Promise<IDBDatabase | null> {
  return (conn ??= new Promise(res => {
    const fail = () => { persistent = false; res(null); };
    try {
      const q = indexedDB.open(NAME, VERSION);
      q.onupgradeneeded = () => {
        const d = q.result;
        d.createObjectStore('kv');
        d.createObjectStore('attempts', { keyPath: 'id', autoIncrement: true }).createIndex('at', 'at');
        d.createObjectStore('sessions', { keyPath: 'id', autoIncrement: true });
        d.createObjectStore('exams', { keyPath: 'id' });
        d.createObjectStore('review', { keyPath: 'id' });
        d.createObjectStore('days', { keyPath: 'day' });
      };
      q.onsuccess = () => { const d = q.result; d.onversionchange = () => { d.close(); conn = undefined; }; res(d); };
      q.onerror = fail; q.onblocked = fail;
    } catch { fail(); }
  }));
}
const done = <T>(q: IDBRequest<T>) => new Promise<T>((ok, no) => { q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
let auto = 1;

export async function get<T>(s: Store, k: IDBValidKey): Promise<T | undefined> {
  const d = await open(); if (!d) return mem[s].get(k) as T;
  return done(d.transaction(s).objectStore(s).get(k)) as Promise<T | undefined>;
}
export async function all<T>(s: Store): Promise<T[]> {
  const d = await open(); if (!d) return [...mem[s].values()] as T[];
  return done(d.transaction(s).objectStore(s).getAll()) as Promise<T[]>;
}
export interface Write { s: Store; v?: unknown; k?: IDBValidKey; del?: IDBValidKey }
/** Mehrere Änderungen in einer einzigen Transaktion – entweder alles oder nichts. */
export async function write(ops: Write[]): Promise<void> {
  if (!ops.length) return;
  const d = await open();
  if (!d) {
    for (const o of ops) { if (o.del !== undefined) mem[o.s].delete(o.del); else { const v = o.v as Record<string, unknown>; const k = o.k ?? (v[o.s === 'days' ? 'day' : 'id'] as IDBValidKey | undefined) ?? auto++; mem[o.s].set(k, o.s === 'kv' ? v : { ...v, ...(o.s === 'attempts' || o.s === 'sessions' ? { id: k } : {}) }); } }
    return;
  }
  const t = d.transaction([...new Set(ops.map(o => o.s))], 'readwrite');
  for (const o of ops) { const st = t.objectStore(o.s); if (o.del !== undefined) st.delete(o.del); else if (o.k !== undefined) st.put(o.v, o.k); else st.put(o.v); }
  await new Promise<void>((ok, no) => { t.oncomplete = () => ok(); t.onerror = () => no(t.error); t.onabort = () => no(t.error); });
}
export async function clearAll(): Promise<void> {
  const d = await open(); if (!d) { STORES.forEach(s => mem[s].clear()); return; }
  const t = d.transaction([...STORES], 'readwrite'); STORES.forEach(s => t.objectStore(s).clear());
  await new Promise<void>((ok, no) => { t.oncomplete = () => ok(); t.onerror = () => no(t.error); });
}
/** Ersetzt den gesamten Bestand in einer Transaktion (Wiederherstellen einer Sicherung). */
export async function replaceAll(data: Partial<Record<Store, unknown[]>>, kv: Record<string, unknown>): Promise<void> {
  const d = await open();
  if (!d) { await clearAll(); await write([...Object.entries(kv).map(([k, v]) => ({ s: 'kv' as const, k, v })), ...STORES.filter(s => s !== 'kv').flatMap(s => (data[s] ?? []).map(v => ({ s, v })))]); return; }
  const t = d.transaction([...STORES], 'readwrite');
  STORES.forEach(s => t.objectStore(s).clear());
  for (const [k, v] of Object.entries(kv)) t.objectStore('kv').put(v, k);
  for (const s of STORES) if (s !== 'kv') for (const v of data[s] ?? []) t.objectStore(s).put(v);
  await new Promise<void>((ok, no) => { t.oncomplete = () => ok(); t.onerror = () => no(t.error); t.onabort = () => no(t.error); });
}
export async function kvAll(): Promise<Record<string, unknown>> {
  const d = await open(); if (!d) return Object.fromEntries(mem.kv) as Record<string, unknown>;
  const st = d.transaction('kv').objectStore('kv'), [k, v] = await Promise.all([done(st.getAllKeys()), done(st.getAll())]);
  return Object.fromEntries(k.map((x, i) => [String(x), v[i]]));
}
