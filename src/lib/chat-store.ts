import { useSyncExternalStore } from "react";
import type { ChatTurn } from "./chat-limits";

export type StoredMessage = ChatTurn & { id: string; error?: boolean };
export type Thread = { id: string; title: string; updatedAt: number; messages: StoredMessage[] };

const KEY = "ziyo-ai:threads:v1";
const listeners = new Set<() => void>();
let cache: Thread[] | null = null;
const EMPTY: Thread[] = [];

function read(): Thread[] {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    cache = Array.isArray(parsed) ? (parsed as Thread[]) : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(next: Thread[]) {
  cache = [...next].sort((a, b) => b.updatedAt - a.updatedAt);
  try {
    window.localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    /* storage full or blocked: keep in memory */
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

export function useThreads(): Thread[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function newId() {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 12);
}

export function saveMessages(threadId: string, messages: StoredMessage[]) {
  const all = read();
  const existing = all.find((t) => t.id === threadId);
  const firstUser = messages.find((m) => m.role === "user")?.content ?? "Yangi suhbat";
  const title = existing?.title ?? firstUser.replace(/\s+/g, " ").slice(0, 60);
  const thread: Thread = { id: threadId, title, updatedAt: Date.now(), messages };
  write([thread, ...all.filter((t) => t.id !== threadId)]);
}

export function deleteThread(threadId: string) {
  write(read().filter((t) => t.id !== threadId));
}
