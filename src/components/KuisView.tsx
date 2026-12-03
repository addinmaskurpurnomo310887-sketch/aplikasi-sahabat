import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpenCheck,
  CheckCircle2,
  ChevronRight,
  HelpCircle,
  MessageCircleHeart,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { APP_IMAGES } from '../constants/assets';
import type { GradeBand, QuizCategoryId, QuizQuestion, StudentAccount } from '../types';
import { MascotGuide } from './MascotGuide';
import { SafeImage } from './SafeImage';

interface KuisViewProps {
  questions: QuizQuestion[];
  student: StudentAccount | null;
  onBackHome: () => void;
  onSaveQuizResult: (
    quizTypeId: QuizCategoryId,
    quizTitle: string,
    correctCount: number,
    totalQuestions: number
  ) => void;
}

const QUIZ_CATEGORIES: {
  id: QuizCategoryId;
  title: string;
  subtitle: string;
  color: string;
  icon: typeof HelpCircle;
}[] = [
  {
    id: 'tebak-jenis',
    title: '1. Tebak Jenis Bullying',
    subtitle: 'Bedakan fisik, verbal, sosial, dan internet',
    color: 'bg-sky-600 text-white',
    icon: HelpCircle,
  },
  {
    id: 'bercanda-menyakiti',
    title: '2. Bercanda atau Menyakiti?',
    subtitle: 'Kenali candaan sehat dan sikap melukai',
    color: 'bg-amber-500 text-white',
    icon: MessageCircleHeart,
  },
  {
    id: 'benar-salah',
    title: '3. Benar atau Salah',
    subtitle: 'Uji fakta penting seputar sekolah aman',
    color: 'bg-emerald-600 text-white',
    icon: CheckCircle2,
  },
  {
    id: 'tindakan-tepat',
    title: '4. Pilih Tindakan yang Tepat',
    subtitle: 'Latihan menjaga diri dan menolong aman',
    color: 'bg-orange-500 text-white',
    icon: ShieldCheck,
  },
  {
    id: 'cerita-solusi',
    title: '5. Cerita dan Solusi',
    subtitle: 'Baca kejadian sekolah lalu pilih solusinya',
    color: 'bg-sky-700 text-white',
    icon: BookOpenCheck,
  },
  {
    id: 'tantangan-sahabat',
    title: '6. Tantangan Sahabat',
    subtitle: 'Latihan lengkap menjadi sahabat peduli',
    color: 'bg-emerald-700 text-white',
    icon: Sparkles,
  },
];

export function KuisView({
  questions,
  student,
  onBackHome,
  onSaveQuizResult,
}: KuisViewProps) {
  const studentBand: GradeBand = student && student.grade <= 3 ? '1-3' : '4-6';
  const [activeCategory, setActiveCategory] = useState<QuizCategoryId | null>(null);
  const [qIndex, setQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [solvedCorrectlyCount, setSolvedCorrectlyCount] = useState(0);
  const [hadWrongOnCurrent, setHadWrongOnCurrent] = useState(false);
  const [finished, setFinished] = useState(false);

  const activeCategoryInfo = QUIZ_CATEGORIES.find((c) => c.id === activeCategory) ?? null;

  const activeQuestions = useMemo(() => {
    if (!activeCategory) return [];
    const matching = questions.filter(
      (q) =>
        q.quizTypeId === activeCategory &&
        (q.gradeBand === 'all' || q.gradeBand === studentBand)
    );
    if (matching.length > 0) return matching;
    return questions.filter((q) => q.quizTypeId === activeCategory);
  }, [questions, activeCategory, studentBand]);

  const startCategory = (catId: QuizCategoryId) => {
    setActiveCategory(catId);
    setQIndex(0);
    setSelectedOption(null);
    setSolvedCorrectlyCount(0);
    setHadWrongOnCurrent(false);
    setFinished(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentQuestion = activeQuestions[qIndex];

  const handleSelectOption = (idx: number) => {
    if (!currentQuestion) return;
    if (selectedOption === currentQuestion.correctIndex) return;
    setSelectedOption(idx);
    if (idx === currentQuestion.correctIndex) {
      if (!hadWrongOnCurrent) {
        setSolvedCorrectlyCount((c) => c + 1);
      }
    } else {
      setHadWrongOnCurrent(true);
    }
  };

  const handleRetryCurrent = () => {
    setSelectedOption(null);
  };

  const handleNext = () => {
    if (qIndex + 1 < activeQuestions.length) {
      setQIndex((i) => i + 1);
      setSelectedOption(null);
      setHadWrongOnCurrent(false);
    } else {
      setFinished(true);
      if (activeCategoryInfo) {
        onSaveQuizResult(
          activeCategoryInfo.id,
          activeCategoryInfo.title,
          solvedCorrectlyCount,
          activeQuestions.length
        );
      }
    }
  };

  // --- ACTIVE QUIZ PLAYER ---
  if (activeCategory && activeCategoryInfo) {
    if (finished) {
      return (
        <div className="max-w-lg mx-auto space-y-5">
          <button
            type="button"
            onClick={() => setActiveCategory(null)}
            className="inline-flex items-center gap-2 min-h-[44px] px-2 text-sm font-bold text-sky-700"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Kembali ke Pilihan Kuis</span>
          </button>

          <div className="card-3d rounded-3xl p-5 sm:p-7 space-y-5 text-center">
            <div className="h-44 rounded-2xl overflow-hidden bg-amber-50 border border-amber-100">
              <SafeImage
                src={APP_IMAGES.celebration}
                alt="Perayaan menyelesaikan kuis SAHABAT"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                <Award className="w-4 h-4" />
                <span>Latihan Selesai</span>
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                Hebat sudah berlatih, {student ? student.fullName.split(' ')[0] : 'Sahabat'}!
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Kamu telah menyelesaikan <strong>{activeQuestions.length} pertanyaan</strong> pada{' '}
                {activeCategoryInfo.title} dengan hasil langsung benar{' '}
                <strong className="font-mono tabular-nums">
                  {solvedCorrectlyCount} dari {activeQuestions.length}
                </strong>
                .
              </p>
            </div>

            <MascotGuide
              title="Semangat dari Robot SAHABAT"
              message="Setiap latihan membuatmu semakin paham cara bersikap baik dan melindungi teman. Teruslah belajar ya!"
              tone="praise"
              compact
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => startCategory(activeCategoryInfo.id)}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white font-bold text-sm text-slate-800"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Main Lagi</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveCategory(null)}
                className="btn-3d-primary min-h-[48px] rounded-2xl bg-sky-600 text-white font-bold text-sm"
              >
                Pilih Kuis Lain
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (!currentQuestion) {
      return (
        <div className="max-w-lg mx-auto space-y-4">
          <button
            type="button"
            onClick={() => setActiveCategory(null)}
            className="inline-flex items-center gap-2 min-h-[44px] text-sm font-bold text-sky-700"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Kembali ke Pilihan Kuis</span>
          </button>
          <div className="rounded-3xl bg-white border border-slate-200 p-6 text-center text-slate-600">
            Soal untuk kuis ini belum tersedia.
          </div>
        </div>
      );
    }

    const isAnswered = selectedOption !== null;
    const isCorrect = selectedOption === currentQuestion.correctIndex;

    return (
      <div className="max-w-xl mx-auto space-y-5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setActiveCategory(null)}
            className="inline-flex items-center gap-2 min-h-[44px] px-2 text-sm font-bold text-sky-700"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Kembali</span>
          </button>
          <span className="text-xs font-bold text-slate-500 font-mono tabular-nums">
            Soal {qIndex + 1} / {activeQuestions.length}
          </span>
        </div>

        <div className="card-3d rounded-3xl overflow-hidden">
          {currentQuestion.illustrationKey && (
            <div className="h-44 sm:h-52 bg-sky-50">
              <SafeImage
                src={APP_IMAGES[currentQuestion.illustrationKey]}
                alt="Ilustrasi soal"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="p-5 sm:p-6 space-y-4">
            <p className="text-xs font-bold text-sky-700">{activeCategoryInfo.title}</p>
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">
              {currentQuestion.prompt}
            </h1>

            <div className="space-y-3">
              {currentQuestion.options.map((opt, idx) => {
                const picked = selectedOption === idx;
                const rightOpt = idx === currentQuestion.correctIndex;
                let cls = 'bg-slate-50 border-slate-200 text-slate-900';
                if (isAnswered) {
                  if (picked && rightOpt) {
                    cls = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold';
                  } else if (picked && !rightOpt) {
                    cls = 'bg-amber-50 border-amber-400 text-amber-950';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isCorrect}
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full min-h-[56px] text-left rounded-2xl border-2 p-4 text-sm sm:text-base transition-colors flex items-start gap-3 ${cls}`}
                  >
                    <span className="w-7 h-7 rounded-lg bg-white border border-slate-300 text-xs font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="leading-snug">{opt}</span>
                  </button>
                );
              })}
            </div>

            {isAnswered && (
              <div className="space-y-3 pt-2">
                {isCorrect ? (
                  <>
                    <MascotGuide
                      title="Jawabanmu Tepat!"
                      message={currentQuestion.friendlyExplanation}
                      tone="praise"
                      compact
                    />
                    <button
                      type="button"
                      onClick={handleNext}
                      className="btn-3d-primary w-full min-h-[52px] inline-flex items-center justify-center gap-2 rounded-2xl bg-sky-600 text-white font-bold text-base"
                    >
                      <span>
                        {qIndex + 1 < activeQuestions.length ? 'Soal Berikutnya' : 'Lihat Hasil'}
                      </span>
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </>
                ) : (
                  <div className="space-y-3">
                    <MascotGuide
                      title="Yuk Coba Lagi!"
                      message={`Tidak apa-apa salah saat belajar! Petunjuk SAHABAT: ${currentQuestion.friendlyExplanation}`}
                      tone="care"
                      compact
                    />
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={handleRetryCurrent}
                        className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-500 text-white font-bold text-sm"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Coba Lagi</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleNext}
                        className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white text-slate-800 font-bold text-sm"
                      >
                        <span>Lanjut</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // --- MENU 6 JENIS KUIS ---
  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-2 min-h-[44px] px-2 text-sm font-bold text-sky-700"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Kembali ke Beranda</span>
      </button>

      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Menu Kuis SAHABAT</h1>
        <p className="text-sm text-slate-600 mt-1">
          Pilih jenis kuis untuk berlatih bersama Robot SAHABAT. Tidak perlu takut salah!
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {QUIZ_CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const prevAttempt = student?.quizResults.find((r) => r.quizTypeId === cat.id);

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => startCategory(cat.id)}
              className="card-3d card-3d-interactive w-full rounded-3xl p-5 flex items-center justify-between gap-4 text-left cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${cat.color}`}
                >
                  <Icon className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-extrabold text-slate-900 leading-snug">
                    {cat.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{cat.subtitle}</p>
                  {prevAttempt && (
                    <p className="text-[11px] font-bold text-emerald-700 mt-1 font-mono tabular-nums">
                      Pernah berlatih · {prevAttempt.correctCount}/{prevAttempt.totalQuestions}
                    </p>
                  )}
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
