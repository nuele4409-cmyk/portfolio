/**
 * The post you're working on, kept in this browser so it's still there when you come back.
 * Saved in IndexedDB rather than localStorage: screenshots you drop in only exist as temporary
 * blob: links, which die with the tab, so the image files themselves are stored with the draft
 * (often several MB, past localStorage's limit). Nothing leaves the browser.
 */
import type { Format } from "./export";
import type { Post, Shot } from "./model";

export type Draft = { presetId: string; format: Format; shotsTouched: boolean; post: Post };

type StoredShot = Shot & { blob?: Blob };
type Stored = Omit<Draft, "post"> & { v: 1; post: Omit<Post, "shots"> & { shots: StoredShot[] } };

const DB = "post-studio";
const STORE = "draft";
const KEY = "current";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const req = fn(db.transaction(STORE, mode).objectStore(STORE));
      req.onsuccess = () => resolve(req.result as T);
      req.onerror = () => reject(req.error);
    });
  } finally {
    db.close();
  }
}

/** An uploaded screenshot's file, read once and reused on every save after. */
const files = new Map<string, Blob>();
const fileOf = async (src: string) => {
  const known = files.get(src);
  if (known) return known;
  const blob = await (await fetch(src)).blob();
  files.set(src, blob);
  return blob;
};

export async function saveDraft(d: Draft): Promise<void> {
  const shots: StoredShot[] = await Promise.all(
    d.post.shots.map(async (s) => (s.src.startsWith("blob:") ? { ...s, src: "", blob: await fileOf(s.src) } : s)),
  );
  const value: Stored = { v: 1, presetId: d.presetId, format: d.format, shotsTouched: d.shotsTouched, post: { ...d.post, shots } };
  await run("readwrite", (s) => s.put(value, KEY));
}

/** The saved draft with its screenshots turned back into links, or null when there isn't one. */
export async function loadDraft(): Promise<Draft | null> {
  try {
    const v = await run<Stored | undefined>("readonly", (s) => s.get(KEY));
    if (!v || v.v !== 1) return null;
    const shots = v.post.shots.map(({ blob, ...s }) => {
      if (!blob) return s;
      const src = URL.createObjectURL(blob);
      files.set(src, blob);
      return { ...s, src };
    });
    return { presetId: v.presetId, format: v.format, shotsTouched: v.shotsTouched, post: { ...v.post, shots } };
  } catch {
    return null; // private windows can refuse IndexedDB: the studio still works, it just won't remember
  }
}

export async function clearDraft(): Promise<void> {
  await run("readwrite", (s) => s.delete(KEY)).catch(() => undefined);
}
