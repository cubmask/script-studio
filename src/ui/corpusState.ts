import { useCallback, useEffect, useState } from 'react';
import { openIndexedDbStore, type Collection, type CorpusStore } from '../corpus';

export interface CorpusApi {
  ready: boolean;
  /** False when the browser refused IndexedDB (e.g. some private modes): collections last until the tab closes. */
  persistent: boolean;
  collections: Collection[];
  save(c: Collection): Promise<Collection>;
  remove(id: string): Promise<void>;
}

export function useCorpus(): CorpusApi {
  const [store, setStore] = useState<CorpusStore | null>(null);
  const [collections, setCollections] = useState<Collection[]>([]);
  useEffect(() => {
    let live = true;
    void openIndexedDbStore().then(async (s) => {
      const list = await s.list().catch(() => []);
      if (live) { setStore(s); setCollections(list.sort((a, b) => a.created - b.created)); }
    });
    return () => { live = false; };
  }, []);
  const save = useCallback(async (c: Collection) => {
    const u = { ...c, updated: Date.now() };
    setCollections((cs) => (cs.some((x) => x.id === u.id) ? cs.map((x) => (x.id === u.id ? u : x)) : [...cs, u]));
    await store?.put(u);
    return u;
  }, [store]);
  const remove = useCallback(async (id: string) => {
    setCollections((cs) => cs.filter((c) => c.id !== id));
    await store?.remove(id);
  }, [store]);
  return { ready: !!store, persistent: store?.persistent ?? false, collections, save, remove };
}
