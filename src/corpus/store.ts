// Device-local storage for collections: IndexedDB in the browser, a Map in tests or when IndexedDB is unavailable.
import type { Collection } from './types';

export interface CorpusStore {
  readonly persistent: boolean;
  list(): Promise<Collection[]>;
  put(c: Collection): Promise<void>;
  remove(id: string): Promise<void>;
}

export function memoryStore(initial: Collection[] = []): CorpusStore {
  const m = new Map(initial.map((c) => [c.id, structuredClone(c)]));
  return {
    persistent: false,
    async list() { return [...m.values()].map((c) => structuredClone(c)); },
    async put(c) { m.set(c.id, structuredClone(c)); },
    async remove(id) { m.delete(id); },
  };
}

const DB = 'script-studio';
const STORE = 'collections';

function req<T>(r: IDBRequest<T>): Promise<T> {
  return new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
}

export async function openIndexedDbStore(): Promise<CorpusStore> {
  if (typeof indexedDB === 'undefined') return memoryStore();
  try {
    const open = indexedDB.open(DB, 1);
    open.onupgradeneeded = () => { if (!open.result.objectStoreNames.contains(STORE)) open.result.createObjectStore(STORE, { keyPath: 'id' }); };
    const db = await req(open);
    const tx = (mode: IDBTransactionMode) => db.transaction(STORE, mode).objectStore(STORE);
    return {
      persistent: true,
      async list() { return (await req(tx('readonly').getAll())) as Collection[]; },
      async put(c) { await req(tx('readwrite').put(c)); },
      async remove(id) { await req(tx('readwrite').delete(id)); },
    };
  } catch {
    return memoryStore();
  }
}
