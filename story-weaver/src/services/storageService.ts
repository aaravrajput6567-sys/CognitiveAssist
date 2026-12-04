import { openDB, type IDBPDatabase } from 'idb';
import { DIFFICULTY_CONFIG } from '../config/difficultyConfig.ts';
import type {
  CalibrationData,
  CaregiverSettings,
  LoggedStoryEvent,
  SessionSummary,
  StoredRecallPrompt,
} from '../types/session.ts';

const DB_NAME = 'cognitive_assist_story_weaver_v1';
const STORE_EVENTS = 'events';
const STORE_SESSIONS = 'sessions';
const STORE_META = 'meta';

export const DEFAULT_SETTINGS: CaregiverSettings = {
  pin: '1234',
  nickname: 'Story Friend',
  locale: 'en-IN',
  fontScale: 'standard',
  sessionLength: DIFFICULTY_CONFIG.DEFAULT_SESSION_LENGTH,
  llmMode: false,
  sourceQuestions: false,
  nextSessionRecall: false,
  speechEnabled: false,
};

let dbPromise: Promise<IDBPDatabase> | null = null;

async function getDb(): Promise<IDBPDatabase | null> {
  if (typeof indexedDB === 'undefined') return null;
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_EVENTS)) {
          db.createObjectStore(STORE_EVENTS, { keyPath: 'uid', autoIncrement: true });
        }
        if (!db.objectStoreNames.contains(STORE_SESSIONS)) {
          db.createObjectStore(STORE_SESSIONS, { keyPath: 'session_id' });
        }
        if (!db.objectStoreNames.contains(STORE_META)) {
          db.createObjectStore(STORE_META);
        }
      },
    });
  }
  return dbPromise;
}

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocalJson(key: string, val: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Ignore storage quota errors
  }
}

export const storageService = {
  async getSettings(): Promise<CaregiverSettings> {
    const lsFont = localStorage.getItem('ca_font_size');
    const syncedFontScale: CaregiverSettings['fontScale'] =
      lsFont === 'font-xl' ? 'xl' : lsFont === 'font-large' ? 'large' : 'standard';

    try {
      const db = await getDb();
      if (db) {
        const saved = (await db.get(STORE_META, 'settings')) as Partial<CaregiverSettings> | undefined;
        return { ...DEFAULT_SETTINGS, fontScale: syncedFontScale, ...saved };
      }
    } catch {
      // Fallback below
    }
    const saved = readLocalJson<Partial<CaregiverSettings>>('sw_settings', {});
    return { ...DEFAULT_SETTINGS, fontScale: syncedFontScale, ...saved };
  },

  async saveSettings(partial: Partial<CaregiverSettings>): Promise<CaregiverSettings> {
    const merged = { ...(await this.getSettings()), ...partial };
    writeLocalJson('sw_settings', merged);
    const fontClass =
      merged.fontScale === 'xl'
        ? 'font-xl'
        : merged.fontScale === 'large'
        ? 'font-large'
        : 'font-standard';
    localStorage.setItem('ca_font_size', fontClass);
    document.documentElement.classList.remove('font-standard', 'font-large', 'font-xl');
    document.documentElement.classList.add(fontClass);

    try {
      const db = await getDb();
      if (db) await db.put(STORE_META, merged, 'settings');
    } catch {
      // localStorage already updated
    }
    return merged;
  },

  async getCalibration(): Promise<CalibrationData | null> {
    try {
      const db = await getDb();
      if (db) {
        const val = (await db.get(STORE_META, 'calibration')) as CalibrationData | undefined;
        if (val) return val;
      }
    } catch {
      // Ignore
    }
    return readLocalJson<CalibrationData | null>('sw_calibration', null);
  },

  async saveCalibration(data: CalibrationData): Promise<void> {
    writeLocalJson('sw_calibration', data);
    try {
      const db = await getDb();
      if (db) await db.put(STORE_META, data, 'calibration');
    } catch {
      // Ignore
    }
  },

  async getCurrentDelta(): Promise<number> {
    try {
      const db = await getDb();
      if (db) {
        const val = (await db.get(STORE_META, 'current_delta')) as number | undefined;
        if (typeof val === 'number') return val;
      }
    } catch {
      // Ignore
    }
    return readLocalJson<number>('sw_current_delta', DIFFICULTY_CONFIG.INITIAL_DELTA);
  },

  async saveCurrentDelta(delta: number): Promise<void> {
    writeLocalJson('sw_current_delta', delta);
    try {
      const db = await getDb();
      if (db) await db.put(STORE_META, delta, 'current_delta');
    } catch {
      // Ignore
    }
  },

  async getPendingNextSessionRecall(): Promise<StoredRecallPrompt[]> {
    try {
      const db = await getDb();
      if (db) {
        const val = (await db.get(STORE_META, 'next_session_recall')) as StoredRecallPrompt[] | undefined;
        if (Array.isArray(val)) return val;
      }
    } catch {
      // Ignore
    }
    return readLocalJson<StoredRecallPrompt[]>('sw_next_session_recall', []);
  },

  async saveNextSessionRecall(prompts: StoredRecallPrompt[]): Promise<void> {
    writeLocalJson('sw_next_session_recall', prompts);
    try {
      const db = await getDb();
      if (db) await db.put(STORE_META, prompts, 'next_session_recall');
    } catch {
      // Ignore
    }
  },

  async logEvent(event: LoggedStoryEvent): Promise<void> {
    const existing = readLocalJson<LoggedStoryEvent[]>('sw_events', []);
    existing.push(event);
    writeLocalJson('sw_events', existing.slice(-1500));

    try {
      const db = await getDb();
      if (db) await db.add(STORE_EVENTS, event);
    } catch {
      // Ignore
    }
  },

  async getAllEvents(): Promise<LoggedStoryEvent[]> {
    try {
      const db = await getDb();
      if (db) {
        const rows = (await db.getAll(STORE_EVENTS)) as LoggedStoryEvent[];
        if (rows.length > 0) return rows;
      }
    } catch {
      // Ignore
    }
    return readLocalJson<LoggedStoryEvent[]>('sw_events', []);
  },

  async saveSessionSummary(summary: SessionSummary): Promise<void> {
    const list = readLocalJson<SessionSummary[]>('sw_sessions', []);
    const filtered = list.filter((s) => s.session_id !== summary.session_id);
    filtered.unshift(summary);
    writeLocalJson('sw_sessions', filtered);

    try {
      const db = await getDb();
      if (db) await db.put(STORE_SESSIONS, summary);
    } catch {
      // Ignore
    }
  },

  async getAllSessions(): Promise<SessionSummary[]> {
    try {
      const db = await getDb();
      if (db) {
        const rows = (await db.getAll(STORE_SESSIONS)) as SessionSummary[];
        if (rows.length > 0) {
          return rows.sort((a, b) => b.timestamp - a.timestamp);
        }
      }
    } catch {
      // Ignore
    }
    return readLocalJson<SessionSummary[]>('sw_sessions', []).sort(
      (a, b) => b.timestamp - a.timestamp
    );
  },

  async deleteAllData(): Promise<void> {
    localStorage.removeItem('sw_events');
    localStorage.removeItem('sw_sessions');
    localStorage.removeItem('sw_calibration');
    localStorage.removeItem('sw_current_delta');
    localStorage.removeItem('sw_next_session_recall');
    localStorage.removeItem('sw_settings');

    try {
      const db = await getDb();
      if (db) {
        await db.clear(STORE_EVENTS);
        await db.clear(STORE_SESSIONS);
        await db.clear(STORE_META);
      }
    } catch {
      // Ignore
    }
  },

  async exportAllAsJson(): Promise<string> {
    const [settings, sessions, events] = await Promise.all([
      this.getSettings(),
      this.getAllSessions(),
      this.getAllEvents(),
    ]);
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        prototype: 'Story Weaver (Research Prototype)',
        settings: { ...settings, pin: '[REDACTED]' },
        sessions,
        events,
      },
      null,
      2
    );
  },

  async exportSessionsAsCsv(): Promise<string> {
    const sessions = await this.getAllSessions();
    const headers = [
      'session_id',
      'date',
      'nickname',
      'CT_k',
      'smoothed_CT_k',
      'mean_recognition_D',
      'mean_order_O',
      'patient_origin_accuracy',
      'storyteller_origin_accuracy',
      'mean_intrusion_rate',
      'delta_k',
      'delta_next',
      'distress_k',
      'total_trials',
      'duration_seconds',
      'llm_used_trials',
    ];
    const rows = sessions.map((s) =>
      [
        s.session_id,
        new Date(s.timestamp).toISOString(),
        `"${(s.nickname || 'Story Friend').replace(/"/g, '""')}"`,
        s.CT_k,
        s.smoothed_CT_k,
        s.mean_recognition_D,
        s.mean_order_O ?? '',
        s.patient_origin_accuracy ?? '',
        s.storyteller_origin_accuracy ?? '',
        s.mean_intrusion_rate,
        s.delta_k,
        s.delta_next,
        s.distress_k,
        s.total_trials,
        s.duration_seconds,
        s.llm_used_trials,
      ].join(',')
    );
    return [headers.join(','), ...rows].join('\n');
  },
};
