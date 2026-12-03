import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type {
  AppSettings,
  ChapterModule,
  HelpReport,
  ParentAccessLog,
  ParentAccount,
  QuizQuestion,
  StudentAccount,
  ViolationAuditEntry,
  ViolationRecord,
} from '../src/types.ts';
import {
  DEFAULT_SETTINGS,
  INITIAL_HELP_REPORTS,
  INITIAL_MODULES,
  INITIAL_QUESTIONS,
  INITIAL_STUDENTS,
} from './seedData.ts';

export interface TeacherCredential {
  username: string;
  salt: string;
  hash: string;
}

export interface PersistedStore {
  schemaVersion: number;
  modules: ChapterModule[];
  questions: QuizQuestion[];
  students: StudentAccount[];
  helpReports: HelpReport[];
  violations: ViolationRecord[];
  violationAuditLogs: ViolationAuditEntry[];
  parentAccounts: ParentAccount[];
  parentAccessLogs: ParentAccessLog[];
  settings: AppSettings;
  teacherCredential: TeacherCredential | null;
}

const CURRENT_SCHEMA_VERSION = 6;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'sahabat-store.json');

if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid store path configuration');
}

function createInitialStore(): PersistedStore {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    modules: structuredClone(INITIAL_MODULES),
    questions: structuredClone(INITIAL_QUESTIONS),
    students: structuredClone(INITIAL_STUDENTS),
    helpReports: structuredClone(INITIAL_HELP_REPORTS),
    violations: [],
    violationAuditLogs: [],
    parentAccounts: [],
    parentAccessLogs: [],
    settings: structuredClone(DEFAULT_SETTINGS),
    teacherCredential: null,
  };
}

let storeCache: PersistedStore | null = null;

export function loadStore(): PersistedStore {
  if (storeCache) {
    return storeCache;
  }
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<PersistedStore>;

      const hasLatestSchema =
        parsed.schemaVersion === CURRENT_SCHEMA_VERSION &&
        Array.isArray(parsed.modules) &&
        parsed.modules.length >= 12 &&
        Boolean(parsed.modules[0]?.lowerGrade);

      if (hasLatestSchema) {
        storeCache = {
          schemaVersion: CURRENT_SCHEMA_VERSION,
          modules: parsed.modules!,
          questions:
            Array.isArray(parsed.questions) && parsed.questions.length > 0
              ? parsed.questions
              : structuredClone(INITIAL_QUESTIONS),
          students:
            Array.isArray(parsed.students) && parsed.students.length > 0
              ? parsed.students
              : structuredClone(INITIAL_STUDENTS),
          helpReports: Array.isArray(parsed.helpReports)
            ? parsed.helpReports
            : structuredClone(INITIAL_HELP_REPORTS),
          violations: Array.isArray(parsed.violations) ? parsed.violations : [],
          violationAuditLogs: Array.isArray(parsed.violationAuditLogs)
            ? parsed.violationAuditLogs
            : [],
          parentAccounts: Array.isArray(parsed.parentAccounts) ? parsed.parentAccounts : [],
          parentAccessLogs: Array.isArray(parsed.parentAccessLogs) ? parsed.parentAccessLogs : [],
          settings: parsed.settings
            ? { ...DEFAULT_SETTINGS, ...parsed.settings }
            : structuredClone(DEFAULT_SETTINGS),
          teacherCredential:
            parsed.teacherCredential && typeof parsed.teacherCredential.username === 'string'
              ? parsed.teacherCredential
              : null,
        };
        return storeCache;
      }

      // Migrate v2/v3/v4/v5 store cleanly to v6 while preserving all saved records
      const fresh = createInitialStore();
      if (
        (parsed.schemaVersion === 2 ||
          parsed.schemaVersion === 3 ||
          parsed.schemaVersion === 4 ||
          parsed.schemaVersion === 5) &&
        Array.isArray(parsed.modules) &&
        parsed.modules.length >= 12
      ) {
        fresh.modules = parsed.modules;
        if (Array.isArray(parsed.questions) && parsed.questions.length > 0) {
          fresh.questions = parsed.questions;
        }
        if (Array.isArray(parsed.helpReports)) {
          fresh.helpReports = parsed.helpReports;
        }
        if (Array.isArray(parsed.violations)) {
          fresh.violations = parsed.violations.map((v) => ({
            ...v,
            parentApproved: typeof v.parentApproved === 'boolean' ? v.parentApproved : false,
            parentSummary: typeof v.parentSummary === 'string' ? v.parentSummary : '',
            parentHandlingStatus:
              v.parentHandlingStatus === 'Selesai' ? 'Selesai' : 'Sedang ditangani',
          }));
        }
        if (Array.isArray(parsed.violationAuditLogs)) {
          fresh.violationAuditLogs = parsed.violationAuditLogs;
        }
        if (Array.isArray(parsed.parentAccounts)) {
          fresh.parentAccounts = parsed.parentAccounts;
        }
        if (Array.isArray(parsed.parentAccessLogs)) {
          fresh.parentAccessLogs = parsed.parentAccessLogs;
        }
        if (parsed.teacherCredential && typeof parsed.teacherCredential.username === 'string') {
          fresh.teacherCredential = parsed.teacherCredential;
        }
        if (Array.isArray(parsed.students)) {
          const prevByKey = new Map(
            parsed.students.map((s) => [`${s.grade}:${s.fullName.toLowerCase()}`, s])
          );
          fresh.students = fresh.students.map((s) => {
            const old = prevByKey.get(`${s.grade}:${s.fullName.toLowerCase()}`);
            return old
              ? {
                  ...s,
                  completedChapters: old.completedChapters ?? [],
                  quizResults: old.quizResults ?? [],
                  pledgeSigned: Boolean(old.pledgeSigned),
                  lastActiveAt: old.lastActiveAt ?? '',
                }
              : s;
          });
        }
      }
      if (parsed.settings) {
        fresh.settings = { ...DEFAULT_SETTINGS, ...parsed.settings };
      }
      storeCache = fresh;
      saveStore(storeCache);
      return storeCache;
    }
  } catch (err) {
    console.error('Failed to read sahabat-store.json, initializing fresh store:', err);
  }
  storeCache = createInitialStore();
  saveStore(storeCache);
  return storeCache;
}

export function saveStore(data: PersistedStore): void {
  storeCache = data;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

// --- Password & Session Security ---

const activeTeacherSessions = new Map<
  string,
  { username: string; createdAt: number; expiresAt: number }
>();
const activeStudentSessions = new Map<
  string,
  { studentId: string; createdAt: number; expiresAt: number }
>();
const activeParentSessions = new Map<
  string,
  { parentId: string; createdAt: number; expiresAt: number }
>();
const SESSION_TTL_MS = 1000 * 60 * 60 * 8;

export function hashPassword(password: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

export function verifyPasswordAgainstHash(
  password: string,
  cred: { salt: string; hash: string }
): boolean {
  const derived = crypto.scryptSync(password, cred.salt, 64);
  const expected = Buffer.from(cred.hash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function verifyConstantTime(input: string, target: string): boolean {
  const a = crypto.createHash('sha256').update(input).digest();
  const b = crypto.createHash('sha256').update(target).digest();
  return crypto.timingSafeEqual(a, b);
}

export function issueTeacherSessionToken(username: string): string {
  const token = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  activeTeacherSessions.set(token, {
    username,
    createdAt: now,
    expiresAt: now + SESSION_TTL_MS,
  });
  return token;
}

export function getTeacherSession(
  token: string | undefined
): { username: string } | null {
  if (!token) return null;
  const session = activeTeacherSessions.get(token);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    activeTeacherSessions.delete(token);
    return null;
  }
  return { username: session.username };
}

export function revokeTeacherSessionToken(token: string | undefined): void {
  if (token) {
    activeTeacherSessions.delete(token);
  }
}

export function issueStudentSessionToken(studentId: string): string {
  const token = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  activeStudentSessions.set(token, {
    studentId,
    createdAt: now,
    expiresAt: now + SESSION_TTL_MS,
  });
  return token;
}

export function getStudentSession(
  token: string | undefined
): { studentId: string } | null {
  if (!token) return null;
  const session = activeStudentSessions.get(token);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    activeStudentSessions.delete(token);
    return null;
  }
  return { studentId: session.studentId };
}

export function revokeStudentSessionToken(token: string | undefined): void {
  if (token) {
    activeStudentSessions.delete(token);
  }
}

export function issueParentSessionToken(parentId: string): string {
  const token = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  activeParentSessions.set(token, {
    parentId,
    createdAt: now,
    expiresAt: now + SESSION_TTL_MS,
  });
  return token;
}

export function getParentSession(
  token: string | undefined
): { parentId: string } | null {
  if (!token) return null;
  const session = activeParentSessions.get(token);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    activeParentSessions.delete(token);
    return null;
  }
  return { parentId: session.parentId };
}

export function revokeParentSessionToken(token: string | undefined): void {
  if (token) {
    activeParentSessions.delete(token);
  }
}
