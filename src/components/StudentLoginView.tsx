import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle2, Search, ShieldCheck, UserCheck } from 'lucide-react';
import { APP_IMAGES } from '../constants/assets';
import { OFFICIAL_STUDENT_ROSTER, type RosterStudent } from '../constants/studentRoster';
import type { GradeLevel, StudentAccount } from '../types';
import { SafeImage } from './SafeImage';

interface StudentLoginViewProps {
  currentStudent: StudentAccount | null;
  onBack: () => void;
  onLoggedIn: (student: StudentAccount, token: string) => void;
  onLogout: () => void;
}

export function StudentLoginView({
  currentStudent,
  onBack,
  onLoggedIn,
  onLogout,
}: StudentLoginViewProps) {
  const [roster, setRoster] = useState<RosterStudent[]>(OFFICIAL_STUDENT_ROSTER);
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>(currentStudent?.grade ?? 1);
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    currentStudent?.id ?? ''
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/student/roster')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.roster) && data.roster.length > 0) {
          setRoster(data.roster);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const studentsInGrade = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return roster.filter(
      (s) =>
        s.grade === selectedGrade &&
        (!q || s.fullName.toLowerCase().includes(q))
    );
  }, [roster, selectedGrade, searchQuery]);

  const selectedStudent = useMemo(
    () => roster.find((s) => s.id === selectedStudentId) ?? null,
    [roster, selectedStudentId]
  );

  const handleSelectGrade = (grade: GradeLevel) => {
    setSelectedGrade(grade);
    setSearchQuery('');
    setError('');
    const currentMatch = roster.find(
      (s) => s.id === selectedStudentId && s.grade === grade
    );
    if (!currentMatch) {
      setSelectedStudentId('');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId) {
      setError('Ketuk namamu terlebih dahulu pada daftar kelas.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/student/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId: selectedStudentId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal masuk sebagai siswa.');
      } else {
        onLoggedIn(data.student, data.token || '');
      }
    } catch {
      setError('Tidak dapat terhubung ke server. Coba lagi sebentar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 min-h-[44px] px-2 text-sm font-bold text-sky-700"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Kembali ke Beranda</span>
      </button>

      <div className="card-3d rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl overflow-hidden border border-sky-200 bg-sky-50 shrink-0">
            <SafeImage
              src={APP_IMAGES.mascotRobot}
              alt="Maskot SAHABAT"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Login Siswa</h1>
            <p className="text-xs sm:text-sm text-slate-600">
              Pilih kelasmu lalu ketuk namamu dari daftar siswa.
            </p>
          </div>
        </div>

        {currentStudent && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-emerald-700">Sedang Masuk Sebagai</p>
              <p className="text-base font-bold text-emerald-950">
                {currentStudent.fullName} · Kelas {currentStudent.grade}
              </p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="min-h-[44px] rounded-xl border border-emerald-300 bg-white px-4 py-2 text-xs font-bold text-emerald-900"
            >
              Keluar Akun
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Langkah 1: Pilih Kelas 1–6 */}
          <div>
            <span className="block text-sm font-bold text-slate-800 mb-2">
              1. Pilih Kelasmu (Rombel)
            </span>
            <div className="grid grid-cols-3 gap-2">
              {([1, 2, 3, 4, 5, 6] as GradeLevel[]).map((g) => {
                const count = roster.filter((s) => s.grade === g).length;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => handleSelectGrade(g)}
                    className={`min-h-[52px] rounded-2xl border px-2 py-2 text-center transition-colors ${
                      selectedGrade === g
                        ? 'bg-sky-600 text-white border-sky-700'
                        : 'bg-slate-50 text-slate-800 border-slate-200'
                    }`}
                  >
                    <div className="text-sm font-extrabold">Kelas {g}</div>
                    <div
                      className={`text-[11px] font-mono tabular-nums ${
                        selectedGrade === g ? 'text-sky-100' : 'text-slate-500'
                      }`}
                    >
                      {count} siswa
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Langkah 2: Pilih Nama Siswa dari Data Rombel */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="stu-search"
                className="text-sm font-bold text-slate-800"
              >
                2. Pilih Namamu (Kelas {selectedGrade})
              </label>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {studentsInGrade.length} nama
              </span>
            </div>

            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="stu-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Cari nama di Kelas ${selectedGrade}...`}
                className="w-full min-h-[44px] rounded-2xl border border-slate-300 pl-10 pr-4 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div
              role="radiogroup"
              aria-label={`Daftar siswa Kelas ${selectedGrade}`}
              className="max-h-64 overflow-y-auto space-y-2 pr-1"
            >
              {studentsInGrade.length === 0 ? (
                <p className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-center text-sm text-slate-500">
                  Nama tidak ditemukan di Kelas {selectedGrade}.
                </p>
              ) : (
                studentsInGrade.map((item) => {
                  const isPicked = selectedStudentId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={isPicked}
                      onClick={() => {
                        setSelectedStudentId(item.id);
                        setError('');
                      }}
                      className={`w-full min-h-[52px] rounded-2xl border-2 px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors ${
                        isPicked
                          ? 'bg-sky-50 border-sky-600 text-sky-950'
                          : 'bg-white border-slate-200 text-slate-900'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm sm:text-base font-bold leading-snug truncate">
                          {item.fullName}
                        </p>
                        <p className="text-xs text-slate-500 font-mono tabular-nums">
                          Kelas {item.grade} · Absen {item.absentNumber}
                        </p>
                      </div>
                      {isPicked && (
                        <CheckCircle2
                          className="w-5 h-5 text-sky-600 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {selectedStudent && (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-sm text-emerald-950">
              Terpilih: <strong>{selectedStudent.fullName}</strong> (Kelas{' '}
              {selectedStudent.grade} · Absen {selectedStudent.absentNumber})
            </div>
          )}

          <div className="rounded-2xl bg-sky-50 border border-sky-100 p-3 text-xs text-sky-900 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Aman & ramah anak: cukup pilih namamu tanpa perlu kata sandi, nomor HP, atau alamat.
            </span>
          </div>

          {error && (
            <p className="text-sm font-semibold text-rose-600" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !selectedStudentId}
            className="btn-3d-primary w-full min-h-[52px] inline-flex items-center justify-center gap-2 rounded-2xl bg-sky-600 disabled:opacity-50 text-white font-extrabold text-base"
          >
            <UserCheck className="w-5 h-5" />
            <span>{loading ? 'Sedang Masuk...' : 'MASUK SEBAGAI SISWA'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
