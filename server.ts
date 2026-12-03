import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import path from 'path';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import {
  getStudentSession,
  getTeacherSession,
  hashPassword,
  issueStudentSessionToken,
  issueTeacherSessionToken,
  loadStore,
  revokeStudentSessionToken,
  revokeTeacherSessionToken,
  saveStore,
  verifyConstantTime,
  verifyPasswordAgainstHash,
} from './server/store.ts';
import type {
  GradeLevel,
  ParentChildIncidentDTO,
  ParentChildReportDTO,
  ParentHandlingStatus,
  QuizCategoryId,
  ReportStatus,
  ReportWhat,
  ReportWhere,
  ReportWho,
  ReportWhen,
  StudentAccount,
  ViolationAuditChange,
  ViolationCategory,
  ViolationLevel,
  ViolationRecord,
  ViolationVerificationStatus,
} from './src/types.ts';

const PORT = 3000;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getBearerToken(req: Request): string | undefined {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return undefined;
  return auth.slice(7).trim();
}

type AuthActor =
  | { role: 'teacher'; username: string }
  | { role: 'student'; studentId: string };

function getAuthActor(req: Request): AuthActor | null {
  const token = getBearerToken(req);
  if (!token) return null;
  const teacher = getTeacherSession(token);
  if (teacher) {
    return { role: 'teacher', username: teacher.username };
  }
  const student = getStudentSession(token);
  if (student) {
    return { role: 'student', studentId: student.studentId };
  }
  return null;
}

function requireLoggedInActor(req: Request, res: Response, next: NextFunction): void {
  const actor = getAuthActor(req);
  if (!actor) {
    res.status(401).json({
      error: 'Akses ditolak. Silakan login sebagai siswa atau guru terlebih dahulu.',
    });
    return;
  }
  (req as Request & { authActor?: AuthActor }).authActor = actor;
  next();
}

function requireTeacherAuth(req: Request, res: Response, next: NextFunction): void {
  const session = getTeacherSession(getBearerToken(req));
  if (!session) {
    res.status(401).json({
      error: 'Akses ditolak. Silakan masuk terlebih dahulu sebagai guru.',
    });
    return;
  }
  (req as Request & { teacherUsername?: string }).teacherUsername = session.username;
  next();
}

function requireStudentAuth(req: Request, res: Response, next: NextFunction): void {
  const session = getStudentSession(getBearerToken(req));
  if (!session) {
    res.status(401).json({
      error: 'Akses ditolak. Silakan masuk sebagai siswa terlebih dahulu.',
    });
    return;
  }
  (req as Request & { studentId?: string }).studentId = session.studentId;
  next();
}

function getEnvTeacherConfig(): { username: string; password: string } {
  return {
    username: (process.env.TEACHER_USERNAME || 'admin').trim(),
    password: (process.env.TEACHER_PASSWORD || '').trim(),
  };
}

const VALID_WHO: ReportWho[] = ['Saya sendiri', 'Teman saya', 'Saya melihat kejadian'];
const VALID_WHAT: ReportWhat[] = [
  'Diejek atau dihina',
  'Dipukul atau didorong',
  'Dikucilkan',
  'Diancam',
  'Diganggu melalui internet',
  'Lainnya',
];
const VALID_WHEN: ReportWhen[] = ['Hari ini', 'Kemarin', 'Sudah beberapa kali', 'Tidak ingat'];
const VALID_WHERE: ReportWhere[] = [
  'Di kelas',
  'Di halaman sekolah',
  'Di kantin',
  'Di toilet',
  'Saat perjalanan',
  'Di internet',
  'Lainnya',
];
const VALID_QUIZ_IDS: QuizCategoryId[] = [
  'tebak-jenis',
  'bercanda-menyakiti',
  'benar-salah',
  'tindakan-tepat',
  'cerita-solusi',
  'tantangan-sahabat',
];
const VALID_VIOLATION_CATEGORIES: ViolationCategory[] = [
  'Verbal (Mengejek / Menghina)',
  'Fisik (Memukul / Mendorong)',
  'Sosial (Mengucilkan / Mengabaikan)',
  'Ancaman / Intimidasi',
  'Siber / Internet',
  'Lainnya',
];
const VALID_VIOLATION_LEVELS: ViolationLevel[] = ['Ringan', 'Sedang', 'Berat'];
const LEVEL_POINTS: Record<ViolationLevel, 1 | 2 | 3> = {
  Ringan: 1,
  Sedang: 2,
  Berat: 3,
};
const VALID_VIOLATION_STATUSES: ViolationVerificationStatus[] = [
  'Menunggu Pemeriksaan',
  'Dalam Pemeriksaan',
  'Terverifikasi',
  'Dibatalkan / Tidak Terbukti',
];

function isValidIsoDate(val: unknown): val is string {
  return typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val.trim());
}

const VALID_PARENT_HANDLING: ParentHandlingStatus[] = ['Sedang ditangani', 'Selesai'];

function buildParentChildReport(
  student: StudentAccount,
  violations: ViolationRecord[]
): ParentChildReportDTO {
  // Strictly teacher-verified records only; strips internal chronology/aduan/other student identities
  const verifiedOnly = violations
    .filter((v) => v.studentId === student.id && v.statusPemeriksaan === 'Terverifikasi')
    .sort(
      (a, b) =>
        b.incidentDate.localeCompare(a.incidentDate) || b.createdAt.localeCompare(a.createdAt)
    );

  const incidents: ParentChildIncidentDTO[] = verifiedOnly.map((v) => ({
    id: v.id,
    incidentDate: v.incidentDate,
    category: v.category,
    level: v.level,
    points: v.points,
    summary:
      v.parentSummary.trim() ||
      `Catatan pembinaan terkonfirmasi guru pada kategori ${v.category} (tingkat ${v.level}).`,
    followUpAction: v.followUpAction,
    handlingStatus: v.parentHandlingStatus || 'Sedang ditangani',
  }));

  return {
    studentId: student.id,
    fullName: student.fullName,
    grade: student.grade,
    absentNumber: student.absentNumber,
    verifiedIncidentCount: incidents.length,
    totalPoints: incidents.reduce((acc, item) => acc + item.points, 0),
    incidents,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  loadStore();

  // --- Authenticated Curriculum Bootstrap (Requires Student or Teacher Login, Never Includes Aduan Reports) ---
  app.get('/api/bootstrap', requireLoggedInActor, (_req: Request, res: Response) => {
    const store = loadStore();
    const activeModules = store.modules
      .filter((m) => m.isActive)
      .sort((a, b) => a.order - b.order);

    res.json({
      modules: activeModules,
      questions: store.questions,
      settings: store.settings,
    });
  });

  // --- Student Roster Selection & Academic Progress ---
  app.get('/api/student/roster', (_req: Request, res: Response) => {
    const store = loadStore();
    const roster = store.students.map((s) => ({
      id: s.id,
      fullName: s.fullName,
      grade: s.grade,
      absentNumber: s.absentNumber,
    }));
    res.json({ roster });
  });

  app.post('/api/student/login', (req: Request, res: Response) => {
    const { studentId, fullName, grade, absentNumber } = req.body ?? {};
    const store = loadStore();

    let student =
      typeof studentId === 'string' && studentId.trim()
        ? store.students.find((s) => s.id === studentId.trim())
        : undefined;

    if (!student && typeof fullName === 'string' && fullName.trim()) {
      const cleanName = fullName.trim().replace(/\s+/g, ' ').toLowerCase();
      const numGrade = Number(grade);
      const numAbsent = absentNumber !== undefined ? Number(absentNumber) : null;
      student = store.students.find(
        (s) =>
          s.fullName.toLowerCase() === cleanName &&
          (![1, 2, 3, 4, 5, 6].includes(numGrade) || s.grade === numGrade) &&
          (numAbsent === null || s.absentNumber === numAbsent)
      );
    }

    if (!student) {
      res.status(400).json({
        error: 'Pilih kelas dan nama siswa yang tersedia pada daftar kelas.',
      });
      return;
    }

    student.lastActiveAt = new Date().toISOString();
    saveStore(store);
    const token = issueStudentSessionToken(student.id);
    res.json({ ok: true, student, token });
  });

  app.post('/api/student/logout', (req: Request, res: Response) => {
    revokeStudentSessionToken(getBearerToken(req));
    res.json({ ok: true });
  });

  // --- Strictly Student-Scoped Verified Violation History (Menu Informasi Orang Tua) ---
  app.get('/api/student/me/violations', requireStudentAuth, (req: Request, res: Response) => {
    const studentId = (req as Request & { studentId?: string }).studentId;
    const store = loadStore();
    const student = store.students.find((s) => s.id === studentId);
    if (!student) {
      res.status(404).json({ error: 'Akun siswa tidak ditemukan.' });
      return;
    }

    res.json({
      report: buildParentChildReport(student, store.violations),
      schoolContact: {
        schoolName: store.settings.schoolName,
        phone: store.settings.schoolContactPhone || '',
        email: store.settings.schoolContactEmail || '',
        consultationHours: store.settings.consultationHours || '',
      },
    });
  });

  app.get('/api/student/:id', requireLoggedInActor, (req: Request, res: Response) => {
    const actor = (req as Request & { authActor?: AuthActor }).authActor;
    if (actor?.role === 'student' && actor.studentId !== req.params.id) {
      res.status(403).json({ error: 'Akses ditolak untuk akun siswa lain.' });
      return;
    }
    const store = loadStore();
    const student = store.students.find((s) => s.id === req.params.id);
    if (!student) {
      res.status(404).json({ error: 'Akun siswa tidak ditemukan.' });
      return;
    }
    res.json({ student });
  });

  app.post('/api/student/:id/progress', requireLoggedInActor, (req: Request, res: Response) => {
    const actor = (req as Request & { authActor?: AuthActor }).authActor;
    if (actor?.role === 'student' && actor.studentId !== req.params.id) {
      res.status(403).json({ error: 'Akses ditolak untuk akun siswa lain.' });
      return;
    }
    const store = loadStore();
    const student = store.students.find((s) => s.id === req.params.id);
    if (!student) {
      res.status(404).json({ error: 'Akun siswa tidak ditemukan.' });
      return;
    }

    const { completedChapterId, quizAttempt, pledgeSigned } = req.body ?? {};
    if (typeof completedChapterId === 'string' && completedChapterId.trim()) {
      if (!student.completedChapters.includes(completedChapterId.trim())) {
        student.completedChapters.push(completedChapterId.trim());
      }
    }

    if (quizAttempt && typeof quizAttempt === 'object') {
      const { quizTypeId, quizTitle, correctCount, totalQuestions } = quizAttempt;
      if (
        VALID_QUIZ_IDS.includes(quizTypeId) &&
        typeof quizTitle === 'string' &&
        typeof correctCount === 'number' &&
        typeof totalQuestions === 'number' &&
        totalQuestions > 0
      ) {
        student.quizResults.unshift({
          id: `qr-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          quizTypeId,
          quizTitle: quizTitle.slice(0, 80),
          correctCount: Math.max(0, Math.min(correctCount, totalQuestions)),
          totalQuestions,
          completedAt: new Date().toISOString(),
        });
        if (student.quizResults.length > 30) {
          student.quizResults = student.quizResults.slice(0, 30);
        }
      }
    }

    if (pledgeSigned === true) {
      student.pledgeSigned = true;
    }

    student.lastActiveAt = new Date().toISOString();
    saveStore(store);
    res.json({ ok: true, student });
  });

  // --- Menu Aduan (Requires Student or Teacher Login — Never Publicly Readable, Never Sent to Gemini) ---
  app.post('/api/aduan', requireLoggedInActor, (req: Request, res: Response) => {
    const actor = (req as Request & { authActor?: AuthActor }).authActor;
    const {
      reporterGrade,
      whoNeedsHelp,
      whatHappened,
      story,
      whenHappened,
      whereHappened,
      feelsUnsafeNow,
    } = req.body ?? {};

    if (!VALID_WHO.includes(whoNeedsHelp)) {
      res.status(400).json({ error: 'Pilih siapa yang membutuhkan bantuan.' });
      return;
    }
    if (!VALID_WHAT.includes(whatHappened)) {
      res.status(400).json({ error: 'Pilih apa yang terjadi.' });
      return;
    }
    if (typeof story !== 'string' || story.trim().length < 8) {
      res.status(400).json({ error: 'Ceritakan kejadian minimal 8 huruf.' });
      return;
    }
    if (!VALID_WHEN.includes(whenHappened)) {
      res.status(400).json({ error: 'Pilih kapan kejadian terjadi.' });
      return;
    }
    if (!VALID_WHERE.includes(whereHappened)) {
      res.status(400).json({ error: 'Pilih di mana kejadian terjadi.' });
      return;
    }

    const store = loadStore();
    const matchedStudent =
      actor?.role === 'student'
        ? store.students.find((s) => s.id === actor.studentId)
        : undefined;

    const gradeNum = matchedStudent?.grade ?? Number(reporterGrade);
    const validGrade = [1, 2, 3, 4, 5, 6].includes(gradeNum)
      ? (gradeNum as GradeLevel)
      : undefined;

    const now = new Date().toISOString();
    const report = {
      id: `rep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      studentId: matchedStudent?.id,
      reporterLabel: matchedStudent
        ? `${matchedStudent.fullName} (Kelas ${matchedStudent.grade}, Absen ${matchedStudent.absentNumber})`
        : actor?.role === 'teacher'
          ? `Laporan via Guru (${actor.username})${validGrade ? ` · Kelas ${validGrade}` : ''}`
          : 'Siswa Pelapor',
      reporterGrade: validGrade,
      whoNeedsHelp,
      whatHappened,
      story: story.trim().slice(0, 1500),
      whenHappened,
      whereHappened,
      feelsUnsafeNow: Boolean(feelsUnsafeNow),
      status: 'Baru' as ReportStatus,
      followUpNote: '',
      createdAt: now,
      updatedAt: now,
    };

    store.helpReports.unshift(report);
    saveStore(store);

    res.status(201).json({
      ok: true,
      message:
        'Terima kasih sudah berani bercerita. Kamu tidak sendirian. Guru yang bertugas akan membantu.',
    });
  });

  // --- Optional AI SAHABAT Study Helper inside Materi (Requires Student or Teacher Login; Never used for Aduan) ---
  app.post('/api/ai/sahabat', requireLoggedInActor, async (req: Request, res: Response) => {
    const { message, chapterTitle, gradeBand } = req.body ?? {};
    if (typeof message !== 'string' || !message.trim()) {
      res.status(400).json({ error: 'Tulis pertanyaanmu terlebih dahulu.' });
      return;
    }

    try {
      const ai = getGeminiClient();
      const bandLabel = gradeBand === '1-3' ? 'SD kelas 1–3 (kalimat sangat pendek dan sederhana)' : 'SD kelas 4–6 (bahasa sederhana dan jelas)';
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Topik bab: ${typeof chapterTitle === 'string' ? chapterTitle.slice(0, 80) : 'Anti-Perundungan'}\nPertanyaan siswa: ${message.trim().slice(0, 500)}`,
        config: {
          systemInstruction: `Kamu adalah Robot SAHABAT untuk siswa ${bandLabel}. Jawab dalam bahasa Indonesia singkat (maksimal 3 kalimat), hangat, mudah dipahami anak SD, tanpa menggurui, dan ingatkan untuk meminta bantuan guru jika ada masalah.`,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      res.json({
        reply:
          response.text?.trim() ||
          'Terima kasih sudah bertanya! Ingat ya, kita harus selalu saling menghargai dan berani melapor ke guru jika ada yang menyakiti.',
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg === 'GEMINI_API_KEY_MISSING') {
        res.status(503).json({
          error: 'Fitur tanya AI belum dikonfigurasi pada server (Settings > Secrets).',
        });
        return;
      }
      res.status(500).json({ error: 'Robot SAHABAT sedang tidak tersedia saat ini.' });
    }
  });

  // --- Teacher Authentication (Separated from Student Login, Zero Hardcoded Passwords) ---
  app.get('/api/auth/teacher/status', (req: Request, res: Response) => {
    const envCfg = getEnvTeacherConfig();
    const store = loadStore();
    const session = getTeacherSession(getBearerToken(req));

    const configured = Boolean(envCfg.password) || Boolean(store.teacherCredential);

    res.json({
      configured,
      envManaged: Boolean(envCfg.password),
      expectedUsername: envCfg.password
        ? envCfg.username
        : store.teacherCredential?.username || envCfg.username,
      authenticated: Boolean(session),
      username: session?.username ?? null,
    });
  });

  app.post('/api/auth/teacher/setup', (req: Request, res: Response) => {
    const envCfg = getEnvTeacherConfig();
    if (envCfg.password) {
      res.status(403).json({
        error: 'Akun guru dikelola oleh environment variable server.',
      });
      return;
    }

    const store = loadStore();
    if (store.teacherCredential) {
      res.status(409).json({
        error: 'Akun guru sudah dikonfigurasi. Silakan login menggunakan username dan password.',
      });
      return;
    }

    const { username, password } = req.body ?? {};
    const cleanUser = typeof username === 'string' && username.trim() ? username.trim() : 'admin';
    if (cleanUser.length < 3 || cleanUser.length > 32) {
      res.status(400).json({ error: 'Username minimal 3 karakter.' });
      return;
    }
    if (typeof password !== 'string' || password.trim().length < 6) {
      res.status(400).json({ error: 'Password minimal 6 karakter.' });
      return;
    }

    const { salt, hash } = hashPassword(password.trim());
    store.teacherCredential = {
      username: cleanUser,
      salt,
      hash,
    };
    saveStore(store);

    const token = issueTeacherSessionToken(cleanUser);
    res.status(201).json({ ok: true, token, username: cleanUser });
  });

  app.post('/api/auth/teacher/login', (req: Request, res: Response) => {
    const { username, password } = req.body ?? {};
    if (typeof username !== 'string' || !username.trim() || typeof password !== 'string' || !password.trim()) {
      res.status(400).json({ error: 'Masukkan username dan password guru.' });
      return;
    }

    const cleanUser = username.trim();
    const cleanPass = password.trim();
    const envCfg = getEnvTeacherConfig();
    const store = loadStore();

    let valid = false;
    if (envCfg.password) {
      valid =
        verifyConstantTime(cleanUser, envCfg.username) &&
        verifyConstantTime(cleanPass, envCfg.password);
    } else if (store.teacherCredential) {
      valid =
        verifyConstantTime(cleanUser, store.teacherCredential.username) &&
        verifyPasswordAgainstHash(cleanPass, store.teacherCredential);
    } else {
      res.status(400).json({
        error: 'Akun guru belum dikonfigurasi di backend. Silakan aktifkan akun guru terlebih dahulu.',
      });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'Username atau password guru salah.' });
      return;
    }

    const token = issueTeacherSessionToken(cleanUser);
    res.json({ ok: true, token, username: cleanUser });
  });

  app.post('/api/auth/teacher/logout', (req: Request, res: Response) => {
    revokeTeacherSessionToken(getBearerToken(req));
    res.json({ ok: true });
  });

  app.post('/api/auth/teacher/change-password', requireTeacherAuth, (req: Request, res: Response) => {
    const envCfg = getEnvTeacherConfig();
    if (envCfg.password) {
      res.status(400).json({
        error: 'Password guru diatur melalui environment secret (TEACHER_PASSWORD). Ubah melalui panel Settings > Secrets.',
      });
      return;
    }

    const store = loadStore();
    if (!store.teacherCredential) {
      res.status(400).json({ error: 'Akun guru belum dikonfigurasi.' });
      return;
    }

    const { currentPassword, newPassword, newUsername } = req.body ?? {};
    if (typeof currentPassword !== 'string' || !verifyPasswordAgainstHash(currentPassword.trim(), store.teacherCredential)) {
      res.status(401).json({ error: 'Password saat ini tidak sesuai.' });
      return;
    }
    if (typeof newPassword !== 'string' || newPassword.trim().length < 6) {
      res.status(400).json({ error: 'Password baru minimal 6 karakter.' });
      return;
    }

    const nextUsername =
      typeof newUsername === 'string' && newUsername.trim().length >= 3
        ? newUsername.trim().slice(0, 32)
        : store.teacherCredential.username;

    const { salt, hash } = hashPassword(newPassword.trim());
    store.teacherCredential = { username: nextUsername, salt, hash };
    saveStore(store);

    res.json({ ok: true, username: nextUsername });
  });

  // --- Protected Teacher Endpoints: Academic Data (Separated from Confidential Aduan) ---
  app.get('/api/teacher/academic', requireTeacherAuth, (req: Request, res: Response) => {
    const store = loadStore();
    const gradeParam = req.query.grade ? Number(req.query.grade) : null;
    const students =
      gradeParam && [1, 2, 3, 4, 5, 6].includes(gradeParam)
        ? store.students.filter((s) => s.grade === gradeParam)
        : store.students;

    res.json({
      students,
      modules: [...store.modules].sort((a, b) => a.order - b.order),
      questions: store.questions,
      settings: store.settings,
      summary: {
        totalStudents: store.students.length,
        activeModules: store.modules.filter((m) => m.isActive).length,
        totalQuestions: store.questions.length,
        totalQuizAttempts: store.students.reduce((acc, s) => acc + s.quizResults.length, 0),
      },
    });
  });

  // --- Protected Teacher Endpoints: Confidential Aduan Reports ---
  app.get('/api/teacher/aduan', requireTeacherAuth, (req: Request, res: Response) => {
    const store = loadStore();
    const gradeParam = req.query.grade ? Number(req.query.grade) : null;
    const reports =
      gradeParam && [1, 2, 3, 4, 5, 6].includes(gradeParam)
        ? store.helpReports.filter((r) => r.reporterGrade === gradeParam)
        : store.helpReports;

    res.json({
      reports,
      counts: {
        total: store.helpReports.length,
        baru: store.helpReports.filter((r) => r.status === 'Baru').length,
        ditangani: store.helpReports.filter((r) => r.status === 'Sedang Ditangani').length,
        selesai: store.helpReports.filter((r) => r.status === 'Selesai').length,
      },
    });
  });

  app.patch('/api/teacher/aduan/:id', requireTeacherAuth, (req: Request, res: Response) => {
    const store = loadStore();
    const idx = store.helpReports.findIndex((r) => r.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Aduan tidak ditemukan.' });
      return;
    }

    const { status, followUpNote } = req.body ?? {};
    if (status && ['Baru', 'Sedang Ditangani', 'Selesai'].includes(status)) {
      store.helpReports[idx].status = status;
    }
    if (typeof followUpNote === 'string') {
      store.helpReports[idx].followUpNote = followUpNote.trim().slice(0, 800);
    }
    store.helpReports[idx].updatedAt = new Date().toISOString();

    saveStore(store);
    res.json({ ok: true, report: store.helpReports[idx] });
  });

  // --- Protected Teacher Endpoints: Individual Student Violations & Immutable Audit Trail ---
  app.get('/api/teacher/violations', requireTeacherAuth, (_req: Request, res: Response) => {
    const store = loadStore();
    const studentsRoster = store.students.map((s) => ({
      id: s.id,
      fullName: s.fullName,
      grade: s.grade,
      absentNumber: s.absentNumber,
    }));
    const violations = [...store.violations].sort((a, b) =>
      b.incidentDate.localeCompare(a.incidentDate) || b.createdAt.localeCompare(a.createdAt)
    );
    const auditLogs = [...store.violationAuditLogs].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );

    res.json({
      studentsRoster,
      rosterCount: studentsRoster.length,
      rosterComplete: studentsRoster.length === 47,
      violations,
      auditLogs,
    });
  });

  app.post('/api/teacher/violations', requireTeacherAuth, (req: Request, res: Response) => {
    const teacherUsername =
      (req as Request & { teacherUsername?: string }).teacherUsername || 'admin';
    const {
      studentId,
      incidentDate,
      category,
      level,
      chronology,
      followUpAction,
      statusPemeriksaan,
      recordedBy,
      incidentGroupId,
      sourceReportId,
      parentApproved,
      parentSummary,
      parentHandlingStatus,
    } = req.body ?? {};

    if (Array.isArray(req.body?.studentIds)) {
      res.status(400).json({
        error: 'Pencatatan wajib dilakukan satu siswa per formulir.',
      });
      return;
    }

    const store = loadStore();
    if (store.students.length === 0) {
      res.status(409).json({
        error: 'Database 47 siswa belum tersedia. Silakan unggah kembali database siswa terlebih dahulu.',
      });
      return;
    }

    const student =
      typeof studentId === 'string'
        ? store.students.find((s) => s.id === studentId.trim())
        : undefined;
    if (!student) {
      res.status(400).json({
        error: 'Pilih satu siswa yang sah dari database 47 siswa.',
      });
      return;
    }

    if (!isValidIsoDate(incidentDate)) {
      res.status(400).json({ error: 'Pilih tanggal kejadian yang valid.' });
      return;
    }
    if (!VALID_VIOLATION_CATEGORIES.includes(category)) {
      res.status(400).json({ error: 'Pilih kategori pelanggaran yang valid.' });
      return;
    }
    if (!VALID_VIOLATION_LEVELS.includes(level)) {
      res.status(400).json({ error: 'Pilih tingkat pelanggaran (Ringan, Sedang, atau Berat).' });
      return;
    }
    if (typeof chronology !== 'string' || chronology.trim().length < 8) {
      res.status(400).json({ error: 'Isi kronologi kejadian minimal 8 huruf.' });
      return;
    }
    if (typeof followUpAction !== 'string' || followUpAction.trim().length < 4) {
      res.status(400).json({ error: 'Isi tindak lanjut atau pembinaan minimal 4 huruf.' });
      return;
    }
    if (!VALID_VIOLATION_STATUSES.includes(statusPemeriksaan)) {
      res.status(400).json({ error: 'Pilih status pemeriksaan yang valid.' });
      return;
    }
    if (typeof recordedBy !== 'string' || recordedBy.trim().length < 2) {
      res.status(400).json({ error: 'Isi nama guru pencatat.' });
      return;
    }

    const cleanParentSummary =
      typeof parentSummary === 'string' ? parentSummary.trim().slice(0, 800) : '';
    const wantsParentApproval =
      typeof parentApproved === 'boolean' ? parentApproved : true;
    const cleanHandlingStatus: ParentHandlingStatus = VALID_PARENT_HANDLING.includes(
      parentHandlingStatus
    )
      ? parentHandlingStatus
      : 'Sedang ditangani';

    let validSourceReportId: string | undefined;
    if (typeof sourceReportId === 'string' && sourceReportId.trim()) {
      const foundReport = store.helpReports.find((r) => r.id === sourceReportId.trim());
      if (!foundReport) {
        res.status(400).json({ error: 'ID aduan sumber tidak ditemukan.' });
        return;
      }
      validSourceReportId = foundReport.id;
    }

    const cleanDate = incidentDate.trim();
    const cleanGroupId =
      typeof incidentGroupId === 'string' && incidentGroupId.trim()
        ? incidentGroupId.trim().slice(0, 40)
        : `KEJ-${cleanDate.replace(/-/g, '')}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

    const points = LEVEL_POINTS[level as ViolationLevel];
    const now = new Date().toISOString();

    const record: ViolationRecord = {
      id: `vio-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      incidentGroupId: cleanGroupId,
      ...(validSourceReportId ? { sourceReportId: validSourceReportId } : {}),
      studentId: student.id,
      studentName: student.fullName,
      grade: student.grade,
      absentNumber: student.absentNumber,
      incidentDate: cleanDate,
      category,
      level,
      points,
      chronology: chronology.trim().slice(0, 1500),
      followUpAction: followUpAction.trim().slice(0, 1000),
      statusPemeriksaan,
      recordedBy: recordedBy.trim().slice(0, 80),
      createdByUsername: teacherUsername,
      parentApproved: wantsParentApproval,
      parentSummary: cleanParentSummary,
      parentHandlingStatus: cleanHandlingStatus,
      createdAt: now,
      updatedAt: now,
    };

    const auditEntry = {
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      violationId: record.id,
      studentId: student.id,
      studentName: student.fullName,
      action: 'CREATE' as const,
      actorUsername: teacherUsername,
      reason: validSourceReportId
        ? `Pencatatan individual dari aduan ${validSourceReportId}`
        : 'Pencatatan pelanggaran individual baru',
      changes: [
        { field: 'Tingkat & Poin', before: '-', after: `${record.level} (${record.points} poin)` },
        { field: 'Status Pemeriksaan', before: '-', after: record.statusPemeriksaan },
        { field: 'Kategori', before: '-', after: record.category },
        {
          field: 'Persetujuan Orang Tua',
          before: '-',
          after: record.parentApproved ? 'Disetujui tampil' : 'Belum disetujui tampil',
        },
      ],
      createdAt: now,
    };

    store.violations.unshift(record);
    store.violationAuditLogs.unshift(auditEntry);
    saveStore(store);

    res.status(201).json({ ok: true, violation: record, auditEntry });
  });

  app.patch('/api/teacher/violations/:id', requireTeacherAuth, (req: Request, res: Response) => {
    const teacherUsername =
      (req as Request & { teacherUsername?: string }).teacherUsername || 'admin';
    const store = loadStore();
    const idx = store.violations.findIndex((v) => v.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Catatan pelanggaran tidak ditemukan.' });
      return;
    }

    const {
      incidentDate,
      category,
      level,
      chronology,
      followUpAction,
      statusPemeriksaan,
      recordedBy,
      incidentGroupId,
      parentApproved,
      parentSummary,
      parentHandlingStatus,
      auditReason,
    } = req.body ?? {};

    if (typeof auditReason !== 'string' || auditReason.trim().length < 5) {
      res.status(400).json({
        error: 'Alasan koreksi wajib diisi (minimal 5 huruf) untuk jejak audit.',
      });
      return;
    }

    const prev = store.violations[idx];
    const nextDate = isValidIsoDate(incidentDate) ? incidentDate.trim() : prev.incidentDate;
    const nextCategory = VALID_VIOLATION_CATEGORIES.includes(category) ? category : prev.category;
    const nextLevel = VALID_VIOLATION_LEVELS.includes(level) ? (level as ViolationLevel) : prev.level;
    const nextPoints = LEVEL_POINTS[nextLevel];
    const nextChronology =
      typeof chronology === 'string' && chronology.trim().length >= 8
        ? chronology.trim().slice(0, 1500)
        : prev.chronology;
    const nextFollowUp =
      typeof followUpAction === 'string' && followUpAction.trim().length >= 4
        ? followUpAction.trim().slice(0, 1000)
        : prev.followUpAction;
    const nextStatus = VALID_VIOLATION_STATUSES.includes(statusPemeriksaan)
      ? (statusPemeriksaan as ViolationVerificationStatus)
      : prev.statusPemeriksaan;
    const nextRecordedBy =
      typeof recordedBy === 'string' && recordedBy.trim().length >= 2
        ? recordedBy.trim().slice(0, 80)
        : prev.recordedBy;
    const nextGroupId =
      typeof incidentGroupId === 'string' && incidentGroupId.trim()
        ? incidentGroupId.trim().slice(0, 40)
        : prev.incidentGroupId;
    const nextParentApproved =
      typeof parentApproved === 'boolean' ? parentApproved : prev.parentApproved;
    const nextParentSummary =
      typeof parentSummary === 'string'
        ? parentSummary.trim().slice(0, 800)
        : prev.parentSummary;
    const nextParentHandling: ParentHandlingStatus = VALID_PARENT_HANDLING.includes(
      parentHandlingStatus
    )
      ? parentHandlingStatus
      : prev.parentHandlingStatus || 'Sedang ditangani';

    const changes: ViolationAuditChange[] = [];
    if (nextDate !== prev.incidentDate) {
      changes.push({ field: 'Tanggal Kejadian', before: prev.incidentDate, after: nextDate });
    }
    if (nextCategory !== prev.category) {
      changes.push({ field: 'Kategori', before: prev.category, after: nextCategory });
    }
    if (nextLevel !== prev.level || nextPoints !== prev.points) {
      changes.push({
        field: 'Tingkat & Poin',
        before: `${prev.level} (${prev.points} poin)`,
        after: `${nextLevel} (${nextPoints} poin)`,
      });
    }
    if (nextStatus !== prev.statusPemeriksaan) {
      changes.push({
        field: 'Status Pemeriksaan',
        before: prev.statusPemeriksaan,
        after: nextStatus,
      });
    }
    if (nextChronology !== prev.chronology) {
      changes.push({ field: 'Kronologi', before: prev.chronology, after: nextChronology });
    }
    if (nextFollowUp !== prev.followUpAction) {
      changes.push({ field: 'Tindak Lanjut', before: prev.followUpAction, after: nextFollowUp });
    }
    if (nextRecordedBy !== prev.recordedBy) {
      changes.push({ field: 'Guru Pencatat', before: prev.recordedBy, after: nextRecordedBy });
    }
    if (nextGroupId !== prev.incidentGroupId) {
      changes.push({ field: 'ID Kejadian', before: prev.incidentGroupId, after: nextGroupId });
    }
    if (nextParentApproved !== prev.parentApproved) {
      changes.push({
        field: 'Persetujuan Tampil ke Orang Tua',
        before: prev.parentApproved ? 'Disetujui' : 'Belum disetujui',
        after: nextParentApproved ? 'Disetujui' : 'Belum disetujui',
      });
    }
    if (nextParentSummary !== prev.parentSummary) {
      changes.push({
        field: 'Ringkasan untuk Orang Tua',
        before: prev.parentSummary || '-',
        after: nextParentSummary || '-',
      });
    }
    if (nextParentHandling !== prev.parentHandlingStatus) {
      changes.push({
        field: 'Status Penanganan (Orang Tua)',
        before: prev.parentHandlingStatus || 'Sedang ditangani',
        after: nextParentHandling,
      });
    }

    if (changes.length === 0) {
      res.status(400).json({ error: 'Tidak ada perubahan data yang disimpan.' });
      return;
    }

    const now = new Date().toISOString();
    const updated: ViolationRecord = {
      ...prev,
      incidentDate: nextDate,
      category: nextCategory,
      level: nextLevel,
      points: nextPoints,
      chronology: nextChronology,
      followUpAction: nextFollowUp,
      statusPemeriksaan: nextStatus,
      recordedBy: nextRecordedBy,
      incidentGroupId: nextGroupId,
      parentApproved: nextParentApproved,
      parentSummary: nextParentSummary,
      parentHandlingStatus: nextParentHandling,
      updatedAt: now,
    };

    const auditEntry = {
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      violationId: updated.id,
      studentId: updated.studentId,
      studentName: updated.studentName,
      action: 'UPDATE' as const,
      actorUsername: teacherUsername,
      reason: auditReason.trim().slice(0, 300),
      changes,
      createdAt: now,
    };

    store.violations[idx] = updated;
    store.violationAuditLogs.unshift(auditEntry);
    saveStore(store);

    res.json({ ok: true, violation: updated, auditEntry });
  });

  // --- Protected Teacher Endpoints: Manage Materials, Questions, Settings ---
  app.put('/api/teacher/modules/:id', requireTeacherAuth, (req: Request, res: Response) => {
    const store = loadStore();
    const idx = store.modules.findIndex((m) => m.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Bab materi tidak ditemukan.' });
      return;
    }

    const existing = store.modules[idx];
    const { title, shortTitle, isActive, lowerGrade, upperGrade } = req.body ?? {};

    store.modules[idx] = {
      ...existing,
      title: typeof title === 'string' && title.trim() ? title.trim().slice(0, 100) : existing.title,
      shortTitle:
        typeof shortTitle === 'string' && shortTitle.trim()
          ? shortTitle.trim().slice(0, 60)
          : existing.shortTitle,
      isActive: typeof isActive === 'boolean' ? isActive : existing.isActive,
      lowerGrade:
        lowerGrade && typeof lowerGrade === 'object'
          ? {
              ...existing.lowerGrade,
              summary:
                typeof lowerGrade.summary === 'string' && lowerGrade.summary.trim()
                  ? lowerGrade.summary.trim().slice(0, 240)
                  : existing.lowerGrade.summary,
              keyMessage:
                typeof lowerGrade.keyMessage === 'string' && lowerGrade.keyMessage.trim()
                  ? lowerGrade.keyMessage.trim().slice(0, 240)
                  : existing.lowerGrade.keyMessage,
            }
          : existing.lowerGrade,
      upperGrade:
        upperGrade && typeof upperGrade === 'object'
          ? {
              ...existing.upperGrade,
              summary:
                typeof upperGrade.summary === 'string' && upperGrade.summary.trim()
                  ? upperGrade.summary.trim().slice(0, 240)
                  : existing.upperGrade.summary,
              keyMessage:
                typeof upperGrade.keyMessage === 'string' && upperGrade.keyMessage.trim()
                  ? upperGrade.keyMessage.trim().slice(0, 240)
                  : existing.upperGrade.keyMessage,
            }
          : existing.upperGrade,
    };

    saveStore(store);
    res.json({ ok: true, module: store.modules[idx] });
  });

  app.post('/api/teacher/questions', requireTeacherAuth, (req: Request, res: Response) => {
    const { quizTypeId, gradeBand, prompt, options, correctIndex, friendlyExplanation } =
      req.body ?? {};

    if (
      !VALID_QUIZ_IDS.includes(quizTypeId) ||
      typeof prompt !== 'string' ||
      !prompt.trim() ||
      !Array.isArray(options) ||
      options.length < 2 ||
      typeof correctIndex !== 'number' ||
      correctIndex < 0 ||
      correctIndex >= options.length ||
      typeof friendlyExplanation !== 'string' ||
      !friendlyExplanation.trim()
    ) {
      res.status(400).json({ error: 'Isian soal kuis belum lengkap atau tidak valid.' });
      return;
    }

    const store = loadStore();
    const newQuestion = {
      id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      quizTypeId: quizTypeId as QuizCategoryId,
      gradeBand: gradeBand === '1-3' || gradeBand === '4-6' ? gradeBand : ('all' as const),
      prompt: prompt.trim().slice(0, 300),
      illustrationKey: 'mascotRobot' as const,
      options: options.map((o: unknown) => String(o ?? '').trim().slice(0, 180)),
      correctIndex,
      friendlyExplanation: friendlyExplanation.trim().slice(0, 350),
    };

    store.questions.push(newQuestion);
    saveStore(store);
    res.status(201).json({ ok: true, question: newQuestion });
  });

  app.delete('/api/teacher/questions/:id', requireTeacherAuth, (req: Request, res: Response) => {
    const store = loadStore();
    const next = store.questions.filter((q) => q.id !== req.params.id);
    if (next.length === store.questions.length) {
      res.status(404).json({ error: 'Soal tidak ditemukan.' });
      return;
    }
    store.questions = next;
    saveStore(store);
    res.json({ ok: true });
  });

  app.put('/api/teacher/settings', requireTeacherAuth, (req: Request, res: Response) => {
    const store = loadStore();
    const {
      schoolName,
      teacherAnnouncement,
      schoolContactPhone,
      schoolContactEmail,
      consultationHours,
    } = req.body ?? {};
    store.settings = {
      schoolName:
        typeof schoolName === 'string' && schoolName.trim()
          ? schoolName.trim().slice(0, 80)
          : store.settings.schoolName,
      teacherAnnouncement:
        typeof teacherAnnouncement === 'string'
          ? teacherAnnouncement.trim().slice(0, 300)
          : store.settings.teacherAnnouncement,
      schoolContactPhone:
        typeof schoolContactPhone === 'string'
          ? schoolContactPhone.trim().slice(0, 40)
          : store.settings.schoolContactPhone,
      schoolContactEmail:
        typeof schoolContactEmail === 'string'
          ? schoolContactEmail.trim().slice(0, 80)
          : store.settings.schoolContactEmail,
      consultationHours:
        typeof consultationHours === 'string'
          ? consultationHours.trim().slice(0, 120)
          : store.settings.consultationHours,
    };
    saveStore(store);
    res.json({ ok: true, settings: store.settings });
  });



  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'Endpoint tidak ditemukan.' });
  });

  // --- Vite Middleware / Static Production ---
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SAHABAT server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SAHABAT server:', err);
  process.exit(1);
});
