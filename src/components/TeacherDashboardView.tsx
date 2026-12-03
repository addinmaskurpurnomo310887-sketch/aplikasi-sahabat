import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  KeyRound,
  Lock,
  LogOut,
  Plus,
  Save,
  ShieldAlert,
  Trash2,
  Users,
} from 'lucide-react';
import { APP_IMAGES } from '../constants/assets';
import type {
  AppSettings,
  ChapterModule,
  GradeBand,
  GradeLevel,
  HelpReport,
  QuizCategoryId,
  QuizQuestion,
  ReportStatus,
  StudentAccount,
} from '../types';
import { SafeImage } from './SafeImage';
import { TeacherViolationsSection } from './TeacherViolationsSection';

interface TeacherDashboardViewProps {
  teacherToken: string | null;
  onTokenChange: (token: string | null) => void;
  onBackHome: () => void;
  onCurriculumUpdated: () => Promise<void>;
}

type TeacherTab =
  | 'ringkasan'
  | 'siswa'
  | 'kuis-hasil'
  | 'aduan'
  | 'pelanggaran'
  | 'materi'
  | 'soal'
  | 'akun';

const QUIZ_LABELS: Record<QuizCategoryId, string> = {
  'tebak-jenis': '1. Tebak Jenis Bullying',
  'bercanda-menyakiti': '2. Bercanda atau Menyakiti?',
  'benar-salah': '3. Benar atau Salah',
  'tindakan-tepat': '4. Pilih Tindakan yang Tepat',
  'cerita-solusi': '5. Cerita dan Solusi',
  'tantangan-sahabat': '6. Tantangan Sahabat',
};

export function TeacherDashboardView({
  teacherToken,
  onTokenChange,
  onBackHome,
  onCurriculumUpdated,
}: TeacherDashboardViewProps) {
  const [authStatus, setAuthStatus] = useState<{
    configured: boolean;
    envManaged: boolean;
    expectedUsername: string;
    username: string | null;
  } | null>(null);
  const [usernameInput, setUsernameInput] = useState('admin');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<TeacherTab>('ringkasan');
  const [selectedGrade, setSelectedGrade] = useState<number>(0); // 0 = Semua Kelas
  const [loadingData, setLoadingData] = useState(false);
  const [toast, setToast] = useState('');

  // Academic state (separated from Aduan)
  const [students, setStudents] = useState<StudentAccount[]>([]);
  const [modules, setModules] = useState<ChapterModule[]>([]);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [summary, setSummary] = useState({
    totalStudents: 0,
    activeModules: 12,
    totalQuestions: 0,
    totalQuizAttempts: 0,
  });

  // Confidential Aduan state (loaded strictly from /api/teacher/aduan)
  const [reports, setReports] = useState<HelpReport[]>([]);
  const [reportCounts, setReportCounts] = useState({
    total: 0,
    baru: 0,
    ditangani: 0,
    selesai: 0,
  });
  const [prefillReportForViolation, setPrefillReportForViolation] = useState<HelpReport | null>(
    null
  );

  // Material editing
  const [editingMod, setEditingMod] = useState<ChapterModule | null>(null);

  // Add quiz question form
  const [newQuizType, setNewQuizType] = useState<QuizCategoryId>('tebak-jenis');
  const [newGradeBand, setNewGradeBand] = useState<GradeBand | 'all'>('all');
  const [newPrompt, setNewPrompt] = useState('');
  const [newOpts, setNewOpts] = useState(['', '', '']);
  const [newCorrect, setNewCorrect] = useState(0);
  const [newExplanation, setNewExplanation] = useState('');

  // Account settings
  const [curPass, setCurPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [newUser, setNewUser] = useState('');
  const [passMsg, setPassMsg] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const fetchAuthStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/teacher/status', {
        headers: teacherToken ? { Authorization: `Bearer ${teacherToken}` } : {},
      });
      const data = await res.json();
      setAuthStatus({
        configured: Boolean(data.configured),
        envManaged: Boolean(data.envManaged),
        expectedUsername: data.expectedUsername || 'admin',
        username: data.username ?? null,
      });
      if (data.expectedUsername) {
        setUsernameInput(data.expectedUsername);
      }
      if (teacherToken && !data.authenticated) {
        onTokenChange(null);
      }
    } catch {
      setAuthStatus(null);
    }
  }, [teacherToken, onTokenChange]);

  const fetchTeacherData = useCallback(
    async (token: string, gradeFilter: number) => {
      setLoadingData(true);
      try {
        const gradeQuery = gradeFilter > 0 ? `?grade=${gradeFilter}` : '';
        const [acadRes, aduanRes] = await Promise.all([
          fetch(`/api/teacher/academic${gradeQuery}`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`/api/teacher/aduan${gradeQuery}`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        if (acadRes.status === 401 || aduanRes.status === 401) {
          onTokenChange(null);
          return;
        }

        const acadData = await acadRes.json();
        const aduanData = await aduanRes.json();

        setStudents(acadData.students || []);
        setModules(acadData.modules || []);
        setQuestions(acadData.questions || []);
        setSettings(acadData.settings || null);
        if (acadData.summary) setSummary(acadData.summary);

        setReports(aduanData.reports || []);
        if (aduanData.counts) setReportCounts(aduanData.counts);
      } finally {
        setLoadingData(false);
      }
    },
    [onTokenChange]
  );

  useEffect(() => {
    void fetchAuthStatus();
  }, [fetchAuthStatus]);

  useEffect(() => {
    if (teacherToken) {
      void fetchTeacherData(teacherToken, selectedGrade);
    }
  }, [teacherToken, selectedGrade, fetchTeacherData]);

  const handleLoginOrSetup = async (e: FormEvent) => {
    e.preventDefault();
    if (!usernameInput.trim() || !passwordInput.trim()) {
      setAuthError('Masukkan username dan password guru.');
      return;
    }

    setAuthLoading(true);
    setAuthError('');
    const isSetup = authStatus && !authStatus.configured;
    const endpoint = isSetup ? '/api/auth/teacher/setup' : '/api/auth/teacher/login';

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: usernameInput.trim(),
          password: passwordInput.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Gagal masuk ke Dashboard Guru.');
      } else {
        onTokenChange(data.token);
        setPasswordInput('');
        await fetchAuthStatus();
      }
    } catch {
      setAuthError('Backend autentikasi belum dapat dihubungi saat ini.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (teacherToken) {
      await fetch('/api/auth/teacher/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${teacherToken}` },
      }).catch(() => {});
    }
    onTokenChange(null);
  };

  const handleUpdateReport = async (
    id: string,
    status: ReportStatus,
    followUpNote: string
  ) => {
    if (!teacherToken) return;
    const res = await fetch(`/api/teacher/aduan/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${teacherToken}`,
      },
      body: JSON.stringify({ status, followUpNote }),
    });
    if (res.ok) {
      showToast('Status aduan dan catatan tindak lanjut disimpan.');
      await fetchTeacherData(teacherToken, selectedGrade);
    }
  };

  const handleSaveModule = async () => {
    if (!teacherToken || !editingMod) return;
    const res = await fetch(`/api/teacher/modules/${editingMod.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${teacherToken}`,
      },
      body: JSON.stringify(editingMod),
    });
    if (res.ok) {
      showToast('Materi bab berhasil diperbarui.');
      setEditingMod(null);
      await fetchTeacherData(teacherToken, selectedGrade);
      await onCurriculumUpdated();
    }
  };

  const handleAddQuestion = async (e: FormEvent) => {
    e.preventDefault();
    if (!teacherToken) return;
    const cleanOpts = newOpts.map((o) => o.trim()).filter(Boolean);
    if (!newPrompt.trim() || cleanOpts.length < 2 || !newExplanation.trim()) {
      showToast('Lengkapi pertanyaan, minimal 2 pilihan jawaban, dan penjelasan.');
      return;
    }

    const res = await fetch('/api/teacher/questions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${teacherToken}`,
      },
      body: JSON.stringify({
        quizTypeId: newQuizType,
        gradeBand: newGradeBand,
        prompt: newPrompt.trim(),
        options: cleanOpts,
        correctIndex: Math.min(newCorrect, cleanOpts.length - 1),
        friendlyExplanation: newExplanation.trim(),
      }),
    });
    if (res.ok) {
      setNewPrompt('');
      setNewOpts(['', '', '']);
      setNewCorrect(0);
      setNewExplanation('');
      showToast('Soal kuis baru berhasil ditambahkan.');
      await fetchTeacherData(teacherToken, selectedGrade);
      await onCurriculumUpdated();
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    if (!teacherToken) return;
    const res = await fetch(`/api/teacher/questions/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${teacherToken}` },
    });
    if (res.ok) {
      showToast('Soal kuis dihapus.');
      await fetchTeacherData(teacherToken, selectedGrade);
      await onCurriculumUpdated();
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!teacherToken || !settings) return;
    const res = await fetch('/api/teacher/settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${teacherToken}`,
      },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      showToast('Pengaturan sekolah disimpan.');
      await onCurriculumUpdated();
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!teacherToken) return;
    setPassMsg('');
    const res = await fetch('/api/auth/teacher/change-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${teacherToken}`,
      },
      body: JSON.stringify({
        currentPassword: curPass,
        newPassword: newPass,
        newUsername: newUser.trim() || undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setPassMsg(data.error || 'Gagal memperbarui akun guru.');
    } else {
      setPassMsg('Akun dan password guru berhasil diperbarui.');
      setCurPass('');
      setNewPass('');
      setNewUser('');
    }
  };

  // --- HALAMAN LOGIN GURU (TERPISAH & AMAN) ---
  if (!teacherToken) {
    const isUnconfigured = authStatus && !authStatus.configured;

    return (
      <div className="max-w-lg mx-auto space-y-5">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 min-h-[44px] px-2 text-sm font-bold text-sky-700"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Kembali ke Beranda</span>
        </button>

        <div className="card-3d rounded-3xl p-5 sm:p-7 space-y-5">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl overflow-hidden border border-slate-200 shrink-0">
              <SafeImage
                src={APP_IMAGES.buGuru}
                alt="Bu Guru"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <p className="text-xs font-bold text-sky-700 flex items-center gap-1">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Autentikasi Server-Side Guru</span>
              </p>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                {isUnconfigured ? 'Aktivasi Akun Guru' : 'Login Guru'}
              </h1>
            </div>
          </div>

          {authStatus === null ? (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-950">
              Status konfigurasi backend belum dapat dibaca. Pastikan server berjalan untuk
              verifikasi kredensial guru yang aman.
            </div>
          ) : isUnconfigured ? (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs sm:text-sm text-amber-950 space-y-1.5 leading-relaxed">
              <p className="font-bold">Status: Password guru belum dikonfigurasi di backend.</p>
              <p>
                Password tidak pernah ditanam di kode frontend. Silakan atur{' '}
                <code className="font-mono">TEACHER_PASSWORD</code> pada{' '}
                <strong>Settings &gt; Secrets</strong>, atau aktifkan password awal akun guru
                melalui formulir terenkripsi di bawah ini.
              </p>
            </div>
          ) : (
            <p className="text-sm text-slate-600">
              Masuk dengan username dan password guru untuk memantau progres belajar kelas 1–6 serta
              menindaklanjuti aduan siswa secara terbatas.
            </p>
          )}

          <form onSubmit={handleLoginOrSetup} className="space-y-4">
            <div>
              <label htmlFor="guru-user" className="block text-sm font-bold text-slate-800 mb-1.5">
                Username Guru
              </label>
              <input
                id="guru-user"
                type="text"
                autoComplete="username"
                value={usernameInput}
                onChange={(e) => {
                  setUsernameInput(e.target.value);
                  setAuthError('');
                }}
                placeholder="admin"
                className="w-full min-h-[48px] rounded-2xl border border-slate-300 px-4 py-3 text-base text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="guru-pass" className="block text-sm font-bold text-slate-800 mb-1.5">
                {isUnconfigured ? 'Buat Password Guru (min. 6 karakter)' : 'Password Guru'}
              </label>
              <input
                id="guru-pass"
                type="password"
                autoComplete={isUnconfigured ? 'new-password' : 'current-password'}
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  setAuthError('');
                }}
                placeholder="Masukkan password..."
                className="w-full min-h-[48px] rounded-2xl border border-slate-300 px-4 py-3 text-base text-slate-900"
              />
            </div>

            {authError && (
              <p className="text-sm font-semibold text-rose-600" role="alert">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="btn-3d-primary w-full min-h-[52px] rounded-2xl bg-sky-600 text-white font-extrabold text-base"
            >
              {authLoading
                ? 'Memverifikasi...'
                : isUnconfigured
                  ? 'AKTIFKAN & MASUK DASHBOARD GURU'
                  : 'MASUK DASHBOARD GURU'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // --- DASHBOARD GURU TERAUTENTIKASI ---
  const totalQuizEntries = students.flatMap((s) =>
    s.quizResults.map((qr) => ({ student: s, quiz: qr }))
  );

  return (
    <div className="space-y-5">
      {/* Header Guru */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-emerald-700">
            Dashboard Guru ({authStatus?.username || 'admin'}) · {settings?.schoolName}
          </p>
          <h1 className="text-2xl font-extrabold text-slate-900">Kelola Kelas & Aduan</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBackHome}
            className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700"
          >
            Beranda
          </button>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-slate-900 text-white px-3.5 py-2 text-xs font-bold"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar</span>
          </button>
        </div>
      </div>

      {toast && (
        <div
          className="rounded-2xl bg-emerald-50 border border-emerald-300 px-4 py-3 text-sm font-bold text-emerald-900 flex items-center gap-2"
          role="status"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Pilihan Kelas 1 sampai 6 */}
      <section aria-label="Filter Kelas 1 sampai 6" className="space-y-1.5">
        <span className="text-xs font-bold text-slate-600">Pilih Kelas:</span>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedGrade(0)}
            className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold border ${
              selectedGrade === 0
                ? 'bg-sky-600 text-white border-sky-700'
                : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            Semua Kelas
          </button>
          {([1, 2, 3, 4, 5, 6] as GradeLevel[]).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setSelectedGrade(g)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold border ${
                selectedGrade === g
                  ? 'bg-sky-600 text-white border-sky-700'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              Kelas {g}
            </button>
          ))}
        </div>
      </section>

      {/* Navigasi Tab Dashboard Guru (Memisahkan Data Akademik & Aduan Sensitif) */}
      <div className="flex flex-wrap gap-1.5 p-1.5 bg-slate-200/70 rounded-2xl">
        {[
          { id: 'ringkasan' as const, label: 'Ringkasan', icon: BarChart3 },
          { id: 'siswa' as const, label: 'Siswa & Progres', icon: Users },
          { id: 'kuis-hasil' as const, label: 'Hasil Kuis', icon: ClipboardList },
          { id: 'aduan' as const, label: `Aduan (${reportCounts.baru})`, icon: ShieldAlert },
          { id: 'pelanggaran' as const, label: 'Pelanggaran', icon: AlertTriangle },
          { id: 'materi' as const, label: 'Kelola Materi', icon: BookOpen },
          { id: 'soal' as const, label: 'Kelola Soal', icon: Plus },
          { id: 'akun' as const, label: 'Akun Guru', icon: KeyRound },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                tab === item.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-700'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {loadingData && <p className="text-sm text-slate-500">Memuat data...</p>}

      {/* 1. RINGKASAN PENGGUNAAN APLIKASI */}
      {tab === 'ringkasan' && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="rounded-2xl bg-white border border-slate-200 p-4">
            <p className="text-xs text-slate-500 font-semibold">Siswa Terdaftar</p>
            <p className="text-2xl font-extrabold text-slate-900 font-mono tabular-nums mt-1">
              {summary.totalStudents}
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-4">
            <p className="text-xs text-slate-500 font-semibold">Bab Materi Aktif</p>
            <p className="text-2xl font-extrabold text-sky-700 font-mono tabular-nums mt-1">
              {summary.activeModules}/12
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-4">
            <p className="text-xs text-slate-500 font-semibold">Latihan Kuis</p>
            <p className="text-2xl font-extrabold text-emerald-700 font-mono tabular-nums mt-1">
              {summary.totalQuizAttempts}
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-4">
            <p className="text-xs text-slate-500 font-semibold">Aduan Baru</p>
            <p className="text-2xl font-extrabold text-rose-600 font-mono tabular-nums mt-1">
              {reportCounts.baru}
            </p>
          </div>
        </div>
      )}

      {/* 2. DAFTAR SISWA & PROGRES BELAJAR (AKADEMIK) */}
      {tab === 'siswa' && (
        <section className="rounded-3xl bg-white border border-slate-200 overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-200">
            <h2 className="text-base font-extrabold text-slate-900">
              Daftar Siswa & Progres Belajar ({students.length})
            </h2>
          </div>
          {students.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">Belum ada siswa masuk pada kelas ini.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {students.map((s) => (
                <div
                  key={s.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-bold text-slate-900">{s.fullName}</p>
                    <p className="text-xs text-slate-500 font-mono tabular-nums">
                      Kelas {s.grade} · Absen {s.absentNumber} ·{' '}
                      {s.pledgeSigned ? 'Sudah Berikrar' : 'Belum Berikrar'}
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-sm font-extrabold text-sky-700 font-mono tabular-nums">
                      {s.completedChapters.length}/12 Bab Dipelajari
                    </p>
                    <p className="text-xs text-slate-500 font-mono tabular-nums">
                      {s.quizResults.length} latihan kuis
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 3. HASIL KUIS SISWA (AKADEMIK) */}
      {tab === 'kuis-hasil' && (
        <section className="rounded-3xl bg-white border border-slate-200 overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-200">
            <h2 className="text-base font-extrabold text-slate-900">
              Riwayat Latihan Kuis Siswa ({totalQuizEntries.length})
            </h2>
          </div>
          {totalQuizEntries.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">Belum ada hasil kuis untuk kelas ini.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {totalQuizEntries.map(({ student: s, quiz }) => (
                <div
                  key={quiz.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-bold text-slate-900 text-sm">
                      {s.fullName} · Kelas {s.grade} (Absen {s.absentNumber})
                    </p>
                    <p className="text-xs text-slate-600">{quiz.quizTitle}</p>
                  </div>
                  <div className="text-left sm:text-right">
                    <span className="text-sm font-extrabold text-emerald-700 font-mono tabular-nums">
                      {quiz.correctCount}/{quiz.totalQuestions} tepat
                    </span>
                    <p className="text-[11px] text-slate-400 font-mono tabular-nums">
                      {new Date(quiz.completedAt).toLocaleDateString('id-ID')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 4. DAFTAR ADUAN MASUK & TINDAK LANJUT (TERPISAH & KHUSUS GURU) */}
      {tab === 'aduan' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 text-xs sm:text-sm text-sky-950">
            Data aduan di bawah ini bersifat terbatas hanya untuk guru atau petugas berwenang dan
            dipisahkan dari data akademik siswa.
          </div>

          {reports.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-6 text-sm text-slate-500">
              Belum ada aduan masuk pada filter kelas ini.
            </div>
          ) : (
            reports.map((rep) => (
              <AduanTeacherCard
                key={rep.id}
                report={rep}
                onSave={handleUpdateReport}
                onProcessAduan={(selectedRep) => {
                  setPrefillReportForViolation(selectedRep);
                  setTab('pelanggaran');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            ))
          )}
        </div>
      )}

      {/* 4B. SISTEM CATATAN PELANGGARAN INDIVIDUAL & REKAP 47 SISWA (KHUSUS GURU) */}
      {tab === 'pelanggaran' && teacherToken && (
        <TeacherViolationsSection
          teacherToken={teacherToken}
          teacherUsername={authStatus?.username || 'admin'}
          schoolName={settings?.schoolName || 'SDN Paluhombo 02'}
          dashboardGradeFilter={selectedGrade}
          prefillReport={prefillReportForViolation}
          onClearPrefillReport={() => setPrefillReportForViolation(null)}
          onShowToast={showToast}
          onUnauthorized={() => onTokenChange(null)}
        />
      )}

      {/* 5. PENGELOLAAN 12 BAB MATERI */}
      {tab === 'materi' && (
        <div className="space-y-4">
          {editingMod ? (
            <div className="card-3d rounded-3xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-slate-900">
                  Edit {editingMod.title}
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingMod(null)}
                  className="text-xs font-bold text-slate-500"
                >
                  Batal
                </button>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Judul Bab</label>
                <input
                  type="text"
                  value={editingMod.title}
                  onChange={(e) => setEditingMod({ ...editingMod, title: e.target.value })}
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Pesan Penting (Kelas 1–3)
                </label>
                <textarea
                  rows={2}
                  value={editingMod.lowerGrade.keyMessage}
                  onChange={(e) =>
                    setEditingMod({
                      ...editingMod,
                      lowerGrade: { ...editingMod.lowerGrade, keyMessage: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Pesan Penting (Kelas 4–6)
                </label>
                <textarea
                  rows={2}
                  value={editingMod.upperGrade.keyMessage}
                  onChange={(e) =>
                    setEditingMod({
                      ...editingMod,
                      upperGrade: { ...editingMod.upperGrade, keyMessage: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={editingMod.isActive}
                  onChange={(e) => setEditingMod({ ...editingMod, isActive: e.target.checked })}
                  className="w-4 h-4"
                />
                <span>Aktifkan bab untuk siswa</span>
              </label>
              <button
                type="button"
                onClick={() => void handleSaveModule()}
                className="btn-3d-primary min-h-[46px] inline-flex items-center gap-2 rounded-xl bg-sky-600 text-white font-bold px-5 text-sm"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Bab</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {modules.map((mod) => (
                <div
                  key={mod.id}
                  className="rounded-2xl bg-white border border-slate-200 p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-bold text-sky-700">
                      Bab {mod.order} · {mod.isActive ? 'Aktif' : 'Nonaktif'}
                    </p>
                    <h3 className="text-sm font-extrabold text-slate-900">{mod.shortTitle}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingMod(structuredClone(mod))}
                    className="min-h-[40px] rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-xs font-bold text-slate-800"
                  >
                    Edit
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 6. PENGELOLAAN SOAL KUIS */}
      {tab === 'soal' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form
            onSubmit={handleAddQuestion}
            className="lg:col-span-5 rounded-3xl bg-white border border-slate-200 p-5 space-y-3.5"
          >
            <h2 className="text-base font-extrabold text-slate-900">Tambah Soal Kuis</h2>
            <select
              value={newQuizType}
              onChange={(e) => setNewQuizType(e.target.value as QuizCategoryId)}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm bg-white"
            >
              {Object.entries(QUIZ_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
            <select
              value={newGradeBand}
              onChange={(e) => setNewGradeBand(e.target.value as GradeBand | 'all')}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm bg-white"
            >
              <option value="all">Semua Kelas (1–6)</option>
              <option value="1-3">Khusus Kelas 1–3</option>
              <option value="4-6">Khusus Kelas 4–6</option>
            </select>
            <textarea
              rows={2}
              value={newPrompt}
              onChange={(e) => setNewPrompt(e.target.value)}
              placeholder="Pertanyaan kuis..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            {newOpts.map((opt, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="q-correct"
                  checked={newCorrect === idx}
                  onChange={() => setNewCorrect(idx)}
                />
                <input
                  type="text"
                  value={opt}
                  onChange={(e) => {
                    const next = [...newOpts];
                    next[idx] = e.target.value;
                    setNewOpts(next);
                  }}
                  placeholder={`Pilihan ${String.fromCharCode(65 + idx)}`}
                  className="flex-1 min-h-[42px] rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
            ))}
            <textarea
              rows={2}
              value={newExplanation}
              onChange={(e) => setNewExplanation(e.target.value)}
              placeholder="Penjelasan ramah untuk siswa..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="btn-3d-primary w-full min-h-[46px] rounded-xl bg-sky-600 text-white font-bold text-sm"
            >
              Simpan Soal
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            <h2 className="text-base font-extrabold text-slate-900">
              Bank Soal ({questions.length})
            </h2>
            {questions.map((q) => (
              <div
                key={q.id}
                className="rounded-2xl bg-white border border-slate-200 p-4 flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <p className="text-xs font-bold text-sky-700">
                    {QUIZ_LABELS[q.quizTypeId]} · Kelas {q.gradeBand === 'all' ? '1–6' : q.gradeBand}
                  </p>
                  <p className="text-sm font-bold text-slate-900">{q.prompt}</p>
                  <p className="text-xs text-emerald-700">
                    Jawaban benar: {q.options[q.correctIndex]}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleDeleteQuestion(q.id)}
                  aria-label="Hapus soal"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center text-rose-600 rounded-xl hover:bg-rose-50 shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. PENGATURAN AKUN & SEKOLAH */}
      {tab === 'akun' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {settings && (
            <form
              onSubmit={handleSaveSettings}
              className="rounded-3xl bg-white border border-slate-200 p-5 space-y-4"
            >
              <h2 className="text-base font-extrabold text-slate-900">Identitas Sekolah</h2>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Sekolah</label>
                <input
                  type="text"
                  value={settings.schoolName}
                  onChange={(e) => setSettings({ ...settings, schoolName: e.target.value })}
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Pesan Singkat Guru
                </label>
                <textarea
                  rows={2}
                  value={settings.teacherAnnouncement}
                  onChange={(e) =>
                    setSettings({ ...settings, teacherAnnouncement: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Telepon / WhatsApp Sekolah (Info Orang Tua)
                  </label>
                  <input
                    type="text"
                    value={settings.schoolContactPhone || ''}
                    onChange={(e) =>
                      setSettings({ ...settings, schoolContactPhone: e.target.value })
                    }
                    placeholder="Contoh: 0812-3456-7890"
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email Sekolah (Info Orang Tua)
                  </label>
                  <input
                    type="email"
                    value={settings.schoolContactEmail || ''}
                    onChange={(e) =>
                      setSettings({ ...settings, schoolContactEmail: e.target.value })
                    }
                    placeholder="Contoh: sdnpaluhombo02@sekolah.id"
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Jam Konsultasi Orang Tua
                </label>
                <input
                  type="text"
                  value={settings.consultationHours || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, consultationHours: e.target.value })
                  }
                  placeholder="Contoh: Senin–Jumat, 08.00–13.00 WIB"
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
              <button
                type="submit"
                className="btn-3d-primary min-h-[46px] rounded-xl bg-sky-600 text-white font-bold px-5 text-sm"
              >
                Simpan Pengaturan Sekolah
              </button>
            </form>
          )}

          <form
            onSubmit={handleChangePassword}
            className="rounded-3xl bg-white border border-slate-200 p-5 space-y-4"
          >
            <h2 className="text-base font-extrabold text-slate-900">Pengaturan Akun Guru</h2>
            {authStatus?.envManaged ? (
              <p className="text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-2xl p-4">
                Kredensial guru dikelola melalui environment secret{' '}
                <code className="font-mono">TEACHER_USERNAME</code> dan{' '}
                <code className="font-mono">TEACHER_PASSWORD</code> di{' '}
                <strong>Settings &gt; Secrets</strong>.
              </p>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Username Baru (opsional)
                  </label>
                  <input
                    type="text"
                    value={newUser}
                    onChange={(e) => setNewUser(e.target.value)}
                    placeholder={authStatus?.expectedUsername || 'admin'}
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Password Saat Ini
                  </label>
                  <input
                    type="password"
                    value={curPass}
                    onChange={(e) => setCurPass(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Password Baru (min. 6 karakter)
                  </label>
                  <input
                    type="password"
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm"
                  />
                </div>
                {passMsg && <p className="text-xs font-bold text-sky-800">{passMsg}</p>}
                <button
                  type="submit"
                  className="btn-3d-primary min-h-[46px] rounded-xl bg-slate-900 text-white font-bold px-5 text-sm"
                >
                  Perbarui Akun Guru
                </button>
              </>
            )}
          </form>
        </div>
      )}
    </div>
  );
}

function AduanTeacherCard({
  report,
  onSave,
  onProcessAduan,
}: {
  report: HelpReport;
  onSave: (id: string, status: ReportStatus, note: string) => Promise<void>;
  onProcessAduan: (report: HelpReport) => void;
}) {
  const [status, setStatus] = useState<ReportStatus>(report.status);
  const [note, setNote] = useState(report.followUpNote);

  return (
    <div className="rounded-3xl bg-white border border-slate-200 p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
        <span className="text-slate-900">
          {report.reporterLabel} · {report.whoNeedsHelp} · {report.whatHappened}
        </span>
        <span
          className={
            report.status === 'Selesai'
              ? 'text-emerald-700'
              : report.status === 'Sedang Ditangani'
                ? 'text-amber-700'
                : 'text-rose-700'
          }
        >
          Status: {report.status}
        </span>
      </div>

      {report.feelsUnsafeNow && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-xs font-bold text-rose-800 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>Pelapor menandai merasa tidak aman sekarang. Segera tindak lanjuti.</span>
        </div>
      )}

      <p className="text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-2xl p-4 leading-relaxed">
        “{report.story}”
      </p>

      <div className="text-xs text-slate-500 flex flex-wrap gap-3">
        <span>Kapan: {report.whenHappened}</span>
        <span>·</span>
        <span>Di mana: {report.whereHappened}</span>
        <span>·</span>
        <span className="font-mono tabular-nums">
          {new Date(report.createdAt).toLocaleString('id-ID')}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-1">
        <div className="sm:col-span-3">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as ReportStatus)}
            className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-xs font-bold bg-white"
          >
            <option value="Baru">Baru</option>
            <option value="Sedang Ditangani">Sedang Ditangani</option>
            <option value="Selesai">Selesai</option>
          </select>
        </div>
        <div className="sm:col-span-7">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Catatan tindak lanjut khusus petugas berwenang..."
            className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-xs sm:text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <button
            type="button"
            onClick={() => void onSave(report.id, status, note)}
            className="w-full min-h-[44px] rounded-xl bg-sky-600 text-white font-bold text-xs"
          >
            Simpan
          </button>
        </div>
      </div>

      <div className="pt-1 flex justify-end">
        <button
          type="button"
          onClick={() => onProcessAduan(report)}
          className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 text-xs font-bold text-amber-950"
        >
          <ClipboardCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Proses Aduan</span>
        </button>
      </div>
    </div>
  );
}
