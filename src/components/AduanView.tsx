import { useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Send,
  ShieldCheck,
} from 'lucide-react';
import type {
  GradeLevel,
  ReportWhat,
  ReportWhen,
  ReportWhere,
  ReportWho,
  StudentAccount,
} from '../types';
import { MascotGuide } from './MascotGuide';

interface AduanViewProps {
  student: StudentAccount | null;
  isTeacherMode: boolean;
  authToken: string | null;
  onBackHome: () => void;
}

const WHO_OPTIONS: ReportWho[] = ['Saya sendiri', 'Teman saya', 'Saya melihat kejadian'];
const WHAT_OPTIONS: ReportWhat[] = [
  'Diejek atau dihina',
  'Dipukul atau didorong',
  'Dikucilkan',
  'Diancam',
  'Diganggu melalui internet',
  'Lainnya',
];
const WHEN_OPTIONS: ReportWhen[] = ['Hari ini', 'Kemarin', 'Sudah beberapa kali', 'Tidak ingat'];
const WHERE_OPTIONS: ReportWhere[] = [
  'Di kelas',
  'Di halaman sekolah',
  'Di kantin',
  'Di toilet',
  'Saat perjalanan',
  'Di internet',
  'Lainnya',
];

export function AduanView({ student, isTeacherMode, authToken, onBackHome }: AduanViewProps) {
  const [whoNeedsHelp, setWhoNeedsHelp] = useState<ReportWho>('Saya sendiri');
  const [whatHappened, setWhatHappened] = useState<ReportWhat>('Diejek atau dihina');
  const [story, setStory] = useState('');
  const [whenHappened, setWhenHappened] = useState<ReportWhen>('Hari ini');
  const [whereHappened, setWhereHappened] = useState<ReportWhere>('Di kelas');
  const [feelsUnsafeNow, setFeelsUnsafeNow] = useState<boolean>(false);
  const [reporterGrade, setReporterGrade] = useState<GradeLevel>(student?.grade ?? 4);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (story.trim().length < 8) {
      setError('Ceritakan kejadian minimal 8 huruf agar guru mudah membantu.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/aduan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          reporterGrade: student?.grade ?? reporterGrade,
          whoNeedsHelp,
          whatHappened,
          story: story.trim(),
          whenHappened,
          whereHappened,
          feelsUnsafeNow,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal mengirim aduan. Coba lagi atau temui guru langsung.');
      } else {
        setSuccessMessage(
          data.message ||
            'Terima kasih sudah berani bercerita. Kamu tidak sendirian. Guru yang bertugas akan membantu.'
        );
        setStory('');
      }
    } catch {
      setError(
        'Tidak dapat terhubung ke server. Segera temui wali kelas atau guru piket secara langsung.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (successMessage) {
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

        <div className="card-3d rounded-3xl p-6 space-y-5 text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Aduanmu Sudah Terkirim
          </h1>
          <p className="text-base text-slate-700 leading-relaxed font-medium">
            {successMessage}
          </p>

          {feelsUnsafeNow && (
            <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 text-left text-sm text-amber-950 flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <span>
                Karena kamu merasa tidak aman sekarang, segera dekati ruang guru, wali kelas, atau
                orang dewasa yang kamu percaya saat ini juga.
              </span>
            </div>
          )}

          <MascotGuide
            title="Robot SAHABAT Mendukungmu"
            message="Kamu anak yang berani karena mau meminta pertolongan. Hanya guru atau petugas berwenang yang dapat membaca aduanmu."
            tone="praise"
            compact
          />

          <button
            type="button"
            onClick={onBackHome}
            className="btn-3d-primary w-full min-h-[52px] rounded-2xl bg-sky-600 text-white font-bold text-base"
          >
            Kembali ke Beranda
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-2 min-h-[44px] px-2 text-sm font-bold text-sky-700"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Kembali ke Beranda</span>
      </button>

      <div className="space-y-1.5">
        <h1 className="text-2xl font-extrabold text-slate-900">
          Kamu Boleh Bercerita. Kami Siap Membantu.
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Aduan ini tidak dapat dilihat oleh siswa lain. Ceritamu hanya dibuka oleh guru atau
          petugas sekolah yang bertugas melindungimu.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card-3d rounded-3xl p-5 sm:p-6 space-y-5">
        {!student && (
          <div>
            <label htmlFor="aduan-grade" className="block text-sm font-bold text-slate-900 mb-1.5">
              {isTeacherMode ? 'Kelas Siswa yang Dilaporkan / Didampingi' : 'Kamu Kelas Berapa?'}
            </label>
            <select
              id="aduan-grade"
              value={reporterGrade}
              onChange={(e) => setReporterGrade(Number(e.target.value) as GradeLevel)}
              className="w-full min-h-[48px] rounded-2xl border border-slate-300 px-4 py-2.5 text-sm bg-white"
            >
              {[1, 2, 3, 4, 5, 6].map((g) => (
                <option key={g} value={g}>
                  Kelas {g} SD
                </option>
              ))}
            </select>
          </div>
        )}

        {/* 1. Siapa yang membutuhkan bantuan? */}
        <div>
          <span className="block text-sm font-bold text-slate-900 mb-2">
            1. Siapa yang membutuhkan bantuan?
          </span>
          <div className="grid grid-cols-1 gap-2">
            {WHO_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setWhoNeedsHelp(opt)}
                className={`min-h-[48px] text-left rounded-2xl border-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
                  whoNeedsHelp === opt
                    ? 'bg-sky-50 border-sky-600 text-sky-950'
                    : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {/* 2. Apa yang terjadi? */}
        <div>
          <span className="block text-sm font-bold text-slate-900 mb-2">
            2. Apa yang terjadi?
          </span>
          <div className="grid grid-cols-2 gap-2">
            {WHAT_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setWhatHappened(opt)}
                className={`min-h-[48px] text-left rounded-2xl border-2 px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                  whatHappened === opt
                    ? 'bg-sky-50 border-sky-600 text-sky-950'
                    : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {/* 3. Ceritakan kejadian */}
        <div>
          <label htmlFor="aduan-story" className="block text-sm font-bold text-slate-900 mb-1">
            3. Ceritakan kejadian
          </label>
          <p className="text-xs text-slate-500 mb-2">
            Tulis singkat apa yang kamu alami atau lihat. Tidak perlu menulis alamat rumah atau nomor HP.
          </p>
          <textarea
            id="aduan-story"
            rows={4}
            maxLength={1500}
            value={story}
            onChange={(e) => {
              setStory(e.target.value);
              setError('');
            }}
            placeholder="Contoh: Tadi saat istirahat ada teman yang terus mengejek saya..."
            className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm sm:text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        {/* 4. Kapan terjadi? */}
        <div>
          <span className="block text-sm font-bold text-slate-900 mb-2">
            4. Kapan terjadi?
          </span>
          <div className="grid grid-cols-2 gap-2">
            {WHEN_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setWhenHappened(opt)}
                className={`min-h-[48px] text-left rounded-2xl border-2 px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                  whenHappened === opt
                    ? 'bg-sky-50 border-sky-600 text-sky-950'
                    : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {/* 5. Di mana terjadi? */}
        <div>
          <span className="block text-sm font-bold text-slate-900 mb-2">
            5. Di mana terjadi?
          </span>
          <div className="grid grid-cols-2 gap-2">
            {WHERE_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setWhereHappened(opt)}
                className={`min-h-[48px] text-left rounded-2xl border-2 px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                  whereHappened === opt
                    ? 'bg-sky-50 border-sky-600 text-sky-950'
                    : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {/* 6. Apakah kamu merasa tidak aman sekarang? */}
        <div className="space-y-2.5">
          <span className="block text-sm font-bold text-slate-900">
            6. Apakah kamu merasa tidak aman sekarang?
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setFeelsUnsafeNow(true)}
              className={`min-h-[48px] rounded-2xl border-2 font-bold text-sm ${
                feelsUnsafeNow
                  ? 'bg-rose-600 border-rose-700 text-white'
                  : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            >
              Ya
            </button>
            <button
              type="button"
              onClick={() => setFeelsUnsafeNow(false)}
              className={`min-h-[48px] rounded-2xl border-2 font-bold text-sm ${
                !feelsUnsafeNow
                  ? 'bg-emerald-600 border-emerald-700 text-white'
                  : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            >
              Tidak
            </button>
          </div>

          {feelsUnsafeNow && (
            <div className="rounded-2xl bg-rose-50 border border-rose-300 p-4 text-sm text-rose-950 flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
              <span>
                <strong>Penting:</strong> Jika kamu sedang dalam bahaya atau merasa terancam saat
                ini, segera temui Bu Guru, guru piket, atau orang dewasa yang kamu percaya sekarang
                juga.
              </span>
            </div>
          )}
        </div>

        {/* Honest Child-Safety Privacy Explanation */}
        <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3.5 text-xs text-sky-950 flex items-start gap-2.5 leading-relaxed">
          <ShieldCheck className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Informasi aduan tidak ditampilkan kepada siswa lain dan tidak dikirim ke AI. Jika ada
            risiko keselamatan anak, guru dapat membagikan informasi secara terbatas kepada pihak
            yang bertugas melindungimu.
          </span>
        </div>

        {error && (
          <p className="text-sm font-semibold text-rose-600" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="btn-3d-primary w-full min-h-[54px] inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold text-base"
        >
          <Send className="w-5 h-5" />
          <span>{submitting ? 'Mengirim Aduan...' : 'KIRIM ADUAN'}</span>
        </button>
      </form>
    </div>
  );
}
