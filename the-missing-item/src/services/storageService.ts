import { openDB, type IDBPDatabase } from 'idb';
import { DIFFICULTY_CONFIG } from '../config/difficultyConfig.ts';
import type {
  CalibrationData,
  CaregiverSettings,
  ClueEvent,
  RecognitionEvent,
  SessionSummary,
  SourceEvent,
  TrialEvent,
} from '../types/session.ts';

export type LoggedGameEvent = ClueEvent | RecognitionEvent | SourceEvent | TrialEvent;

const DB_NAME = 'TheMissingItemDB';
const DB_VERSION = 1;

export const DEFAULT_SETTINGS: CaregiverSettings = {
  pin: DIFFICULTY_CONFIG.DEFAULT_CAREGIVER_PIN,
  nickname: 'Meera',
  locale: 'en',
  sessionLength: DIFFICULTY_CONFIG.DEFAULT_SESSION_TRIALS,
  forgetfulNpc: false,
  speechEnabled: true,
};

class StorageService {
  private dbPromise: Promise<IDBPDatabase> | null = null;

  private getDB(): Promise<IDBPDatabase> {
    if (!this.dbPromise) {
      this.dbPromise = openDB(DB_NAME, DB_VERSION, {
        upgrade(db) {
          if (!db.objectStoreNames.contains('sessions')) {
            db.createObjectStore('sessions', { keyPath: 'session_id' });
          }
          if (!db.objectStoreNames.contains('events')) {
            const evStore = db.createObjectStore('events', {
              keyPath: 'event_id',
              autoIncrement: true,
            });
            evStore.createIndex('session_id', 'session_id', { unique: false });
          }
          if (!db.objectStoreNames.contains('keyval')) {
            db.createObjectStore('keyval');
          }
        },
      });
    }
    return this.dbPromise;
  }

  async getSettings(): Promise<CaregiverSettings> {
    try {
      const db = await this.getDB();
      const val = await db.get('keyval', 'settings');
      if (val) return { ...DEFAULT_SETTINGS, ...val };
    } catch {
      // fallback
    }
    const raw = localStorage.getItem('tmi_settings');
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : { ...DEFAULT_SETTINGS };
  }

  async saveSettings(partial: Partial<CaregiverSettings>): Promise<CaregiverSettings> {
    const current = await this.getSettings();
    const updated = { ...current, ...partial };
    try {
      const db = await this.getDB();
      await db.put('keyval', updated, 'settings');
    } catch {
      // fallback
    }
    localStorage.setItem('tmi_settings', JSON.stringify(updated));
    return updated;
  }

  async getCalibration(): Promise<CalibrationData | null> {
    try {
      const db = await this.getDB();
      const val = await db.get('keyval', 'calibration');
      if (val) return val;
    } catch {
      // fallback
    }
    const raw = localStorage.getItem('tmi_calibration');
    return raw ? JSON.parse(raw) : null;
  }

  async saveCalibration(data: CalibrationData): Promise<void> {
    try {
      const db = await this.getDB();
      await db.put('keyval', data, 'calibration');
    } catch {
      // fallback
    }
    localStorage.setItem('tmi_calibration', JSON.stringify(data));
  }

  async getCurrentDelta(): Promise<number> {
    try {
      const db = await this.getDB();
      const val = await db.get('keyval', 'current_delta');
      if (typeof val === 'number') return val;
    } catch {
      // fallback
    }
    const raw = localStorage.getItem('tmi_current_delta');
    return raw ? Number(raw) : DIFFICULTY_CONFIG.INITIAL_DELTA;
  }

  async saveCurrentDelta(delta: number): Promise<void> {
    try {
      const db = await this.getDB();
      await db.put('keyval', delta, 'current_delta');
    } catch {
      // fallback
    }
    localStorage.setItem('tmi_current_delta', String(delta));
  }

  async logEvent(event: LoggedGameEvent): Promise<void> {
    try {
      const db = await this.getDB();
      await db.add('events', event);
    } catch {
      const existing = this.getLocalEvents();
      existing.push(event);
      localStorage.setItem('tmi_events', JSON.stringify(existing));
    }
  }

  private getLocalEvents(): LoggedGameEvent[] {
    const raw = localStorage.getItem('tmi_events');
    return raw ? JSON.parse(raw) : [];
  }

  async getAllEvents(): Promise<LoggedGameEvent[]> {
    try {
      const db = await this.getDB();
      return (await db.getAll('events')) as LoggedGameEvent[];
    } catch {
      return this.getLocalEvents();
    }
  }

  async saveSessionSummary(summary: SessionSummary): Promise<void> {
    try {
      const db = await this.getDB();
      await db.put('sessions', summary);
    } catch {
      const existing = this.getLocalSessions();
      existing.push(summary);
      localStorage.setItem('tmi_sessions', JSON.stringify(existing));
    }
  }

  private getLocalSessions(): SessionSummary[] {
    const raw = localStorage.getItem('tmi_sessions');
    return raw ? JSON.parse(raw) : [];
  }

  async getAllSessions(): Promise<SessionSummary[]> {
    try {
      const db = await this.getDB();
      const all = (await db.getAll('sessions')) as SessionSummary[];
      return all.sort((a, b) => b.timestamp - a.timestamp);
    } catch {
      return this.getLocalSessions().sort((a, b) => b.timestamp - a.timestamp);
    }
  }

  async exportJSON(): Promise<string> {
    const [sessions, events, calibration, settings] = await Promise.all([
      this.getAllSessions(),
      this.getAllEvents(),
      this.getCalibration(),
      this.getSettings(),
    ]);
    return JSON.stringify(
      {
        exported_at: new Date().toISOString(),
        nickname: settings.nickname,
        calibration,
        sessions,
        events,
      },
      null,
      2
    );
  }

  async exportCSV(): Promise<string> {
    const sessions = await this.getAllSessions();
    const header = [
      'session_id',
      'timestamp',
      'nickname',
      'CT_k',
      'smoothed_CT_k',
      'mean_source_accuracy_S',
      'mean_recognition_accuracy_C',
      'mean_intrusion_rate',
      'delta_k',
      'delta_next',
      'distress_k',
      'total_trials',
      'duration_seconds',
    ].join(',');

    const rows = sessions.map((s) =>
      [
        s.session_id,
        new Date(s.timestamp).toISOString(),
        `"${s.nickname.replace(/"/g, '""')}"`,
        s.CT_k.toFixed(4),
        s.smoothed_CT_k.toFixed(4),
        s.mean_source_accuracy_S.toFixed(4),
        s.mean_recognition_accuracy_C.toFixed(4),
        s.mean_intrusion_rate.toFixed(4),
        s.delta_k.toFixed(4),
        s.delta_next.toFixed(4),
        s.distress_k,
        s.total_trials,
        s.duration_seconds,
      ].join(',')
    );

    return [header, ...rows].join('\n');
  }

  async deleteAllData(): Promise<void> {
    try {
      const db = await this.getDB();
      await db.clear('sessions');
      await db.clear('events');
      await db.clear('keyval');
    } catch {
      // fallback
    }
    localStorage.removeItem('tmi_settings');
    localStorage.removeItem('tmi_calibration');
    localStorage.removeItem('tmi_current_delta');
    localStorage.removeItem('tmi_events');
    localStorage.removeItem('tmi_sessions');
  }
}

export const storageService = new StorageService();
