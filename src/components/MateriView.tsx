import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  CheckCircle2,
  ChevronRight,
  HeartHandshake,
  List,
  RotateCcw,
  Send,
} from 'lucide-react';
import { APP_IMAGES } from '../constants/assets';
import type { ChapterModule, GradeBand, StudentAccount } from '../types';
import { MascotGuide } from './MascotGuide';
import { SafeImage } from './SafeImage';

interface MateriViewProps {
  modules: ChapterModule[];
  student: StudentAccount | null;
  isTeacherMode: boolean;
  authToken: string | null;
  completedChapters: string[];
  pledgeSigned: boolean;
  onBackHome: () => void;
  onMarkChapterRead: (chapterId: string) => void;
  onSignPledge: () => void;
}

export function MateriView({
  modules,
  student,
  isTeacherMode,
  authToken,
  completedChapters,
  pledgeSigned,
  onBackHome,
  onMarkChapterRead,
  onSignPledge,
}: MateriViewProps) {
  const defaultBand: GradeBand = student && student.grade <= 3 ? '1-3' : '4-6';
  const [gradeBand, setGradeBand] = useState<GradeBand>(defaultBand);
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);

  // Understanding check inside chapter
  const [pickedOption, setPickedOption] = useState<number | null>(null);

  // Optional Robot SAHABAT question helper
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState('');
  const [aiError, setAiError] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    if (student) {
      setGradeBand(student.grade <= 3 ? '1-3' : '4-6');
    }
  }, [student]);

  const activeIndex = modules.findIndex((m) => m.id === activeChapterId);
  const activeChapter = activeIndex >= 0 ? modules[activeIndex] : null;
  const prevChapter = activeIndex > 0 ? modules[activeIndex - 1] : null;
  const nextChapter =
    activeIndex >= 0 && activeIndex + 1 < modules.length ? modules[activeIndex + 1] : null;

  const openChapter = (chapterId: string) => {
    setActiveChapterId(chapterId);
    setPickedOption(null);
    setAiQuestion('');
    setAiAnswer('');
    setAiError('');
    onMarkChapterRead(chapterId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const askRobotSahabat = async () => {
    if (!activeChapter || !aiQuestion.trim() || aiLoading) return;
    setAiLoading(true);
    setAiError('');
    setAiAnswer('');
    try {
      const res = await fetch('/api/ai/sahabat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          message: aiQuestion.trim(),
          chapterTitle: activeChapter.title,
          gradeBand,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data.error || 'Robot SAHABAT belum bisa menjawab saat ini.');
      } else {
        setAiAnswer(data.reply);
      }
    } catch {
      setAiError('Tidak dapat terhubung ke server.');
    } finally {
      setAiLoading(false);
    }
  };

  // --- DETAIL BAB PEMBELAJARAN ---
  if (activeChapter) {
    const content = gradeBand === '1-3' ? activeChapter.lowerGrade : activeChapter.upperGrade;
    const isCorrect = pickedOption === content.understandingAnswerIndex;
    const isDone = completedChapters.includes(activeChapter.id);

    return (
      <div className="max-w-2xl mx-auto space-y-5">
        {/* Top Back Navigation & Grade Band Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setActiveChapterId(null)}
            className="inline-flex items-center gap-2 min-h-[44px] px-2 text-sm font-bold text-sky-700"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Kembali ke Daftar Materi</span>
          </button>

          <div className="flex items-center gap-1 p-1 bg-slate-200/80 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setGradeBand('1-3');
                setPickedOption(null);
              }}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-bold transition-colors ${
                gradeBand === '1-3' ? 'bg-white text-sky-800 shadow-xs' : 'text-slate-600'
              }`}
            >
              Kelas 1–3
            </button>
            <button
              type="button"
              onClick={() => {
                setGradeBand('4-6');
                setPickedOption(null);
              }}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-bold transition-colors ${
                gradeBand === '4-6' ? 'bg-white text-sky-800 shadow-xs' : 'text-slate-600'
              }`}
            >
              Kelas 4–6
            </button>
          </div>
        </div>

        {/* Chapter Hero Card */}
        <article className="rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-xs">
          <div className="h-48 sm:h-56 w-full bg-sky-50">
            <SafeImage
              src={APP_IMAGES[activeChapter.illustrationKey]}
              alt={activeChapter.title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 text-xs font-bold">
              <span className="text-sky-700">
                Bab {activeChapter.order} dari {modules.length} · Bahasa Kelas {gradeBand}
              </span>
              <span className={isDone ? 'text-emerald-700' : 'text-slate-500'}>
                {isDone ? 'Sudah Dipelajari' : 'Sedang Dibaca'}
              </span>
            </div>

            <h1 className="text-2xl font-extrabold text-slate-900 leading-snug">
              {activeChapter.title}
            </h1>

            <div className="space-y-3">
              {content.paragraphs.map((p, idx) => (
                <p key={idx} className="text-base text-slate-700 leading-relaxed">
                  {p}
                </p>
              ))}
            </div>
          </div>
        </article>

        {/* Contoh Kejadian di Sekolah */}
        <section className="rounded-3xl bg-amber-50 border border-amber-200 p-5 space-y-2">
          <h2 className="text-base font-extrabold text-amber-950">{content.storyTitle}</h2>
          <p className="text-sm sm:text-base text-amber-950 leading-relaxed">{content.storyText}</p>
        </section>

        {/* Pesan Penting */}
        <MascotGuide title="Pesan Penting" message={content.keyMessage} tone="info" compact />

        {/* Pertanyaan Pemahaman */}
        <section className="card-3d rounded-3xl p-5 space-y-4">
          <h2 className="text-base font-extrabold text-slate-900">Cek Pemahamanmu</h2>
          <p className="text-sm sm:text-base font-semibold text-slate-800 leading-relaxed">
            {content.understandingQuestion}
          </p>

          <div className="space-y-2.5">
            {content.understandingOptions.map((opt, idx) => {
              const selected = pickedOption === idx;
              const revealed = pickedOption !== null;
              const right = idx === content.understandingAnswerIndex;

              let btnClass = 'bg-slate-50 border-slate-200 text-slate-900';
              if (revealed) {
                if (selected && right) {
                  btnClass = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold';
                } else if (selected && !right) {
                  btnClass = 'bg-amber-50 border-amber-400 text-amber-950';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={revealed && isCorrect}
                  onClick={() => setPickedOption(idx)}
                  className={`w-full min-h-[52px] text-left rounded-2xl border-2 px-4 py-3 text-sm sm:text-base transition-colors ${btnClass}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {pickedOption !== null && (
            <div className="space-y-3 pt-1">
              {isCorrect ? (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-950 flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                  <span>{content.understandingFeedback}</span>
                </div>
              ) : (
                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-2.5">
                  <p className="text-sm text-amber-950">
                    Hampir tepat! Yuk baca lagi cerita di atas, lalu coba pilih jawaban lainnya.
                  </p>
                  <button
                    type="button"
                    onClick={() => setPickedOption(null)}
                    className="inline-flex items-center gap-1.5 min-h-[40px] rounded-xl bg-white border border-amber-300 px-3.5 py-1.5 text-xs font-bold text-amber-950"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Coba Lagi</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Janji Sahabat Baik pada Bab 12 */}
        {activeChapter.order === 12 && (
          <section className="rounded-3xl bg-sky-50 border border-sky-200 p-5 space-y-3">
            <div className="flex items-center gap-2 text-sky-900 font-extrabold text-base">
              <HeartHandshake className="w-5 h-5 text-sky-700" aria-hidden="true" />
              <span>Janji Menjadi Sahabat yang Baik</span>
            </div>
            <p className="text-sm text-sky-950 leading-relaxed">
              “Aku berjanji akan menghargai semua teman, tidak mengejek atau menyakiti, serta berani
              meminta bantuan guru untuk menjaga sekolah yang aman.”
            </p>
            <button
              type="button"
              onClick={onSignPledge}
              disabled={pledgeSigned}
              className={`w-full min-h-[48px] rounded-2xl font-bold text-sm ${
                pledgeSigned
                  ? 'bg-emerald-600 text-white'
                  : 'btn-3d-primary bg-sky-600 text-white'
              }`}
            >
              {pledgeSigned ? 'Janji Sudah Ditandatangani' : 'Aku Berjanji Menjadi Sahabat Baik'}
            </button>
          </section>
        )}

        {/* Tanya Robot SAHABAT (Opsional di dalam Bab) */}
        <section className="rounded-3xl bg-white border border-slate-200 p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Bot className="w-5 h-5 text-sky-600" aria-hidden="true" />
            <span>Ada pertanyaan tentang bab ini? Tanya Robot SAHABAT</span>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={aiQuestion}
              onChange={(e) => setAiQuestion(e.target.value)}
              placeholder="Contoh: Apa bedanya bertengkar dengan bullying?"
              className="flex-1 min-h-[44px] rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
            <button
              type="button"
              disabled={aiLoading || !aiQuestion.trim()}
              onClick={() => void askRobotSahabat()}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl bg-sky-600 text-white px-4 font-bold text-sm disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          {aiLoading && <p className="text-xs text-slate-500">Robot SAHABAT sedang menjawab...</p>}
          {aiError && <p className="text-xs text-amber-800">{aiError}</p>}
          {aiAnswer && (
            <div className="rounded-2xl bg-sky-50 border border-sky-100 p-3.5 text-sm text-sky-950 leading-relaxed">
              {aiAnswer}
            </div>
          )}
        </section>

        {/* Tombol Wajib di Setiap Bab: Sebelumnya, Kembali ke Daftar Materi, Selanjutnya */}
        <nav
          aria-label="Navigasi Bab"
          className="rounded-3xl bg-white border border-slate-200 p-4 space-y-2.5"
        >
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={!prevChapter}
              onClick={() => prevChapter && openChapter(prevChapter.id)}
              className="min-h-[48px] inline-flex items-center justify-center gap-1.5 rounded-2xl border border-slate-300 bg-white text-slate-800 font-bold text-sm disabled:opacity-40"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Sebelumnya</span>
            </button>

            <button
              type="button"
              disabled={!nextChapter}
              onClick={() => nextChapter && openChapter(nextChapter.id)}
              className="min-h-[48px] inline-flex items-center justify-center gap-1.5 rounded-2xl bg-sky-600 text-white font-bold text-sm disabled:opacity-40"
            >
              <span>Selanjutnya</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setActiveChapterId(null)}
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-100 text-slate-800 font-bold text-sm"
          >
            <List className="w-4 h-4" />
            <span>Kembali ke Daftar Materi</span>
          </button>
        </nav>
      </div>
    );
  }

  // --- DAFTAR 12 BAB MATERI ---
  const learnedCount = modules.filter((m) => completedChapters.includes(m.id)).length;
  const percent = modules.length > 0 ? Math.round((learnedCount / modules.length) * 100) : 0;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 min-h-[44px] px-2 text-sm font-bold text-sky-700"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Kembali ke Beranda</span>
        </button>

        <div className="flex items-center gap-1 p-1 bg-slate-200/80 rounded-xl">
          <button
            type="button"
            onClick={() => setGradeBand('1-3')}
            className={`min-h-[36px] px-3 rounded-lg text-xs font-bold ${
              gradeBand === '1-3' ? 'bg-white text-sky-800 shadow-xs' : 'text-slate-600'
            }`}
          >
            Kelas 1–3
          </button>
          <button
            type="button"
            onClick={() => setGradeBand('4-6')}
            className={`min-h-[36px] px-3 rounded-lg text-xs font-bold ${
              gradeBand === '4-6' ? 'bg-white text-sky-800 shadow-xs' : 'text-slate-600'
            }`}
          >
            Kelas 4–6
          </button>
        </div>
      </div>

      {/* Progres Belajar Siswa */}
      <section className="rounded-3xl bg-white border border-slate-200 p-5 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">12 Bab Materi</h1>
            <p className="text-xs sm:text-sm text-slate-600">
              Tampilan bahasa disesuaikan untuk Kelas {gradeBand} SD
              {isTeacherMode && !student ? ' · Mode Guru' : ''}.
            </p>
          </div>
          <div className="text-right">
            <span className="font-mono tabular-nums text-2xl font-extrabold text-sky-600">
              {percent}%
            </span>
            <p className="text-xs text-slate-500 font-mono tabular-nums">
              {learnedCount}/{modules.length} Bab
            </p>
          </div>
        </div>

        <div
          className="w-full h-3 rounded-full bg-slate-100 overflow-hidden"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-all duration-300"
            style={{ width: `${Math.max(percent, 4)}%` }}
          />
        </div>
      </section>

      {/* Daftar 12 Bab Vertikal di HP, Grid di Desktop */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {modules.map((mod) => {
          const done = completedChapters.includes(mod.id);
          const summary =
            gradeBand === '1-3' ? mod.lowerGrade.summary : mod.upperGrade.summary;

          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => openChapter(mod.id)}
              className="card-3d card-3d-interactive w-full rounded-3xl p-4 sm:p-5 flex items-center justify-between gap-3.5 text-left cursor-pointer"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center font-mono font-extrabold text-sm shrink-0 ${
                    done
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-sky-100 text-sky-800 border border-sky-200'
                  }`}
                >
                  {done ? <CheckCircle2 className="w-5 h-5" /> : mod.order}
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-extrabold text-slate-900 leading-snug">
                    {mod.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5 line-clamp-2">
                    {summary}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
