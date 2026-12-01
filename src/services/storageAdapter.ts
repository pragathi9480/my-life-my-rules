import { AppState } from '../types';
import { createInitialAppState } from '../data/defaults';
import {
  clearAllImagesFromIDB,
  getAllImagesFromIDB,
  saveImageToIDB,
  StoredImageRecord,
} from './idb';

const STORAGE_KEY = 'my_life_my_rules_state_v1';

/**
 * Architecture interface for optional future cloud synchronization (e.g., Supabase).
 * In Local Mode, all operations stay safely in browser localStorage + IndexedDB
 * without requiring network calls or cloud credentials.
 */
export interface StorageAdapter {
  mode: 'local' | 'cloud';
  loadState(): AppState;
  saveState(state: AppState): void;
}

export function loadLocalState(): AppState {
  const fallback = createInitialAppState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || typeof parsed !== 'object') return fallback;

    return {
      ...fallback,
      ...parsed,
      profile: { ...fallback.profile, ...(parsed.profile ?? {}) },
      dashboardConfig: { ...fallback.dashboardConfig, ...(parsed.dashboardConfig ?? {}) },
      healthSettings: { ...fallback.healthSettings, ...(parsed.healthSettings ?? {}) },
      financeBudget: { ...fallback.financeBudget, ...(parsed.financeBudget ?? {}) },
      pomodoroSettings: { ...fallback.pomodoroSettings, ...(parsed.pomodoroSettings ?? {}) },
      dreamBook: {
        ...fallback.dreamBook,
        ...(parsed.dreamBook ?? {}),
        pages: Array.isArray(parsed.dreamBook?.pages) && parsed.dreamBook.pages.length > 0
          ? parsed.dreamBook.pages
          : fallback.dreamBook.pages,
        dreams: Array.isArray(parsed.dreamBook?.dreams) ? parsed.dreamBook.dreams : [],
      },
      achievements: { ...fallback.achievements, ...(parsed.achievements ?? {}) },
    };
  } catch {
    return fallback;
  }
}

export function saveLocalState(state: AppState): { ok: boolean; error?: string } {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to save to browser storage.',
    };
  }
}

export interface FullBackupPayload {
  app: 'MY LIFE, MY RULES';
  backupVersion: number;
  exportedAt: string;
  state: AppState;
  images: StoredImageRecord[];
}

export async function exportFullBackup(state: AppState): Promise<FullBackupPayload> {
  let images: StoredImageRecord[] = [];
  try {
    images = await getAllImagesFromIDB();
  } catch {
    images = [];
  }
  return {
    app: 'MY LIFE, MY RULES',
    backupVersion: 1,
    exportedAt: new Date().toISOString(),
    state,
    images,
  };
}

export function validateBackupPayload(raw: unknown): raw is FullBackupPayload {
  if (!raw || typeof raw !== 'object') return false;
  const obj = raw as Record<string, unknown>;
  if (obj.app !== 'MY LIFE, MY RULES') return false;
  if (!obj.state || typeof obj.state !== 'object') return false;
  const st = obj.state as Record<string, unknown>;
  if (!st.profile || !st.dreamBook || !Array.isArray(st.habits)) return false;
  if (obj.images !== undefined && !Array.isArray(obj.images)) return false;
  return true;
}

export async function restoreFullBackup(payload: FullBackupPayload): Promise<AppState> {
  await clearAllImagesFromIDB();
  if (Array.isArray(payload.images)) {
    for (const img of payload.images) {
      if (img && img.id && img.dataUrl) {
        await saveImageToIDB(img);
      }
    }
  }
  const merged = {
    ...createInitialAppState(),
    ...payload.state,
  };
  saveLocalState(merged);
  return merged;
}

export async function resetAllLocalData(): Promise<AppState> {
  localStorage.removeItem(STORAGE_KEY);
  await clearAllImagesFromIDB();
  const fresh = createInitialAppState();
  saveLocalState(fresh);
  return fresh;
}

export function getLocalStorageByteSize(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || '';
    return new Blob([raw]).size;
  } catch {
    return 0;
  }
}
