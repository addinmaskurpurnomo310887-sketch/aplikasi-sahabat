import { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  GraduationCap,
  HelpCircle,
  Home,
  ShieldAlert,
  UserCheck,
  Users,
} from 'lucide-react';
import { AduanView } from './components/AduanView';
import { KuisView } from './components/KuisView';
import { LoginRequiredGate, type ProtectedMenu } from './components/LoginRequiredGate';
import { MateriView } from './components/MateriView';
import { MobileHomeView, type AppScreen } from './components/MobileHomeView';
import { ParentPortalView } from './components/ParentPortalView';
import { StudentLoginView } from './components/StudentLoginView';
import { TeacherDashboardView } from './components/TeacherDashboardView';
import type {
  ChapterModule,
  QuizCategoryId,
  QuizQuestion,
  StudentAccount,
} from './types';

function isProtectedMenu(screen: AppScreen): screen is ProtectedMenu {
  return (
    screen === 'materi' ||
    screen === 'kuis' ||
    screen === 'aduan' ||
    screen === 'orang-tua'
  );
}

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('beranda');
  const [pendingMenu, setPendingMenu] = useState<ProtectedMenu | null>(null);
  const [modules, setModules] = useState<ChapterModule[]>([]);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [loadingCurriculum, setLoadingCurriculum] = useState(false);

  // Student and Teacher session tokens strictly held in React memory (never localStorage)
  const [student, setStudent] = useState<StudentAccount | null>(null);
  const [studentToken, setStudentToken] = useState<string | null>(null);
  const [teacherToken, setTeacherToken] = useState<string | null>(null);

  // Temporary preview state when Teacher browses Materi without logging in as a student
  const [teacherPreviewChapters, setTeacherPreviewChapters] = useState<string[]>([]);
  const [teacherPreviewPledge, setTeacherPreviewPledge] = useState(false);

  const authToken = studentToken || teacherToken;
  const isLoggedIn = Boolean((student && studentToken) || teacherToken);
  const isTeacherMode = Boolean(teacherToken);

  const loadCurriculum = useCallback(async (tokenOverride?: string | null) => {
    const tokenToUse = tokenOverride ?? authToken;
    if (!tokenToUse) {
      setModules([]);
      setQuestions([]);
      setLoadingCurriculum(false);
      return;
    }

    setLoadingCurriculum(true);
    try {
      const res = await fetch('/api/bootstrap', {
        headers: { Authorization: `Bearer ${tokenToUse}` },
      });
      if (!res.ok) {
        if (res.status === 401) {
          setModules([]);
          setQuestions([]);
        }
        return;
      }
      const data = await res.json();
      setModules(data.modules || []);
      setQuestions(data.questions || []);
    } finally {
      setLoadingCurriculum(false);
    }
  }, [authToken]);

  useEffect(() => {
    void loadCurriculum(authToken);
  }, [authToken, loadCurriculum]);

  const navigateTo = (next: AppScreen) => {
    if (isProtectedMenu(next) && !isLoggedIn) {
      setPendingMenu(next);
      setScreen('login-gate');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (next === 'beranda') {
      setPendingMenu(null);
    }
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTeacherTokenChange = (nextToken: string | null) => {
    const wasEmpty = !teacherToken;
    setTeacherToken(nextToken);

    if (nextToken && wasEmpty && pendingMenu) {
      const target = pendingMenu;
      setPendingMenu(null);
      setScreen(target);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (!nextToken && !(student && studentToken) && isProtectedMenu(screen)) {
      setScreen('beranda');
    }
  };

  const handleMarkChapterRead = (chapterId: string) => {
    if (student && studentToken) {
      if (!student.completedChapters.includes(chapterId)) {
        setStudent({
          ...student,
          completedChapters: [...student.completedChapters, chapterId],
        });
        void fetch(`/api/student/${student.id}/progress`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${studentToken}`,
          },
          body: JSON.stringify({ completedChapterId: chapterId }),
        }).catch(() => {});
      }
    } else if (teacherToken) {
      setTeacherPreviewChapters((prev) =>
        prev.includes(chapterId) ? prev : [...prev, chapterId]
      );
    }
  };

  const handleSignPledge = () => {
    if (student && studentToken) {
      setStudent({ ...student, pledgeSigned: true });
      void fetch(`/api/student/${student.id}/progress`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${studentToken}`,
        },
        body: JSON.stringify({ pledgeSigned: true }),
      }).catch(() => {});
    } else if (teacherToken) {
      setTeacherPreviewPledge(true);
    }
  };

  const handleSaveQuizResult = (
    quizTypeId: QuizCategoryId,
    quizTitle: string,
    correctCount: number,
    totalQuestions: number
  ) => {
    if (!student || !studentToken) return;
    void fetch(`/api/student/${student.id}/progress`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({
        quizAttempt: { quizTypeId, quizTitle, correctCount, totalQuestions },
      }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data?.student) {
          setStudent(data.student);
        }
      })
      .catch(() => {});
  };

  const activeCompletedChapters = student
    ? student.completedChapters
    : teacherPreviewChapters;
  const activePledgeSigned = student ? student.pledgeSigned : teacherPreviewPledge;

  const effectiveGateMenu: ProtectedMenu = isProtectedMenu(screen)
    ? screen
    : pendingMenu ?? 'materi';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Compact Mobile-First Header (Logo SAHABAT, Login Siswa, Login Guru) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => navigateTo('beranda')}
            className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-sky-700 whitespace-nowrap shrink-0 min-h-[44px] flex items-center"
          >
            SAHABAT
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('login-siswa')}
              className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold border whitespace-nowrap transition-colors ${
                student
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-sky-50 border-sky-200 text-sky-800'
              }`}
            >
              {student ? `${student.fullName.split(' ')[0]} · Kls ${student.grade}` : 'Login Siswa'}
            </button>

            <button
              type="button"
              onClick={() => navigateTo('login-guru')}
              className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                teacherToken
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-300 text-slate-800'
              }`}
            >
              {teacherToken ? 'Dashboard Guru' : 'Login Guru'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Scrollable Content (Bottom padding leaves clear space above mobile thumb bar) */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-5 pb-24 md:pb-10">
        {screen === 'beranda' && (
          <MobileHomeView
            student={student}
            isTeacherMode={isTeacherMode}
            isLoggedIn={isLoggedIn}
            onNavigate={navigateTo}
          />
        )}

        {screen === 'login-siswa' && (
          <StudentLoginView
            currentStudent={student}
            onBack={() => navigateTo('beranda')}
            onLoggedIn={(stu, token) => {
              setStudent(stu);
              setStudentToken(token);
              const nextTarget = pendingMenu ?? 'beranda';
              setPendingMenu(null);
              setScreen(nextTarget);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onLogout={() => {
              if (studentToken) {
                void fetch('/api/student/logout', {
                  method: 'POST',
                  headers: { Authorization: `Bearer ${studentToken}` },
                }).catch(() => {});
              }
              setStudent(null);
              setStudentToken(null);
              setPendingMenu(null);
              setScreen('beranda');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {screen === 'login-guru' && (
          <TeacherDashboardView
            teacherToken={teacherToken}
            onTokenChange={handleTeacherTokenChange}
            onBackHome={() => navigateTo('beranda')}
            onCurriculumUpdated={() => loadCurriculum(authToken)}
          />
        )}

        {screen === 'orang-tua' && isLoggedIn && (
          <ParentPortalView
            student={student}
            studentToken={studentToken}
            isTeacherMode={isTeacherMode}
            onOpenTeacherDashboard={() => navigateTo('login-guru')}
            onOpenStudentLogin={() => navigateTo('login-siswa')}
            onBackHome={() => navigateTo('beranda')}
          />
        )}

        {(screen === 'login-gate' || (isProtectedMenu(screen) && !isLoggedIn)) && (
          <LoginRequiredGate
            targetMenu={effectiveGateMenu}
            onChooseStudentLogin={() => navigateTo('login-siswa')}
            onChooseTeacherLogin={() => navigateTo('login-guru')}
            onBackHome={() => navigateTo('beranda')}
          />
        )}

        {isLoggedIn && isProtectedMenu(screen) && loadingCurriculum && modules.length === 0 ? (
          <div className="rounded-3xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-600">
            Menyiapkan materi dan kuis SAHABAT...
          </div>
        ) : (
          <>
            {screen === 'materi' && isLoggedIn && (
              <MateriView
                modules={modules}
                student={student}
                isTeacherMode={isTeacherMode}
                authToken={authToken}
                completedChapters={activeCompletedChapters}
                pledgeSigned={activePledgeSigned}
                onBackHome={() => navigateTo('beranda')}
                onMarkChapterRead={handleMarkChapterRead}
                onSignPledge={handleSignPledge}
              />
            )}

            {screen === 'kuis' && isLoggedIn && (
              <KuisView
                questions={questions}
                student={student}
                onBackHome={() => navigateTo('beranda')}
                onSaveQuizResult={handleSaveQuizResult}
              />
            )}

            {screen === 'aduan' && isLoggedIn && (
              <AduanView
                student={student}
                isTeacherMode={isTeacherMode}
                authToken={authToken}
                onBackHome={() => navigateTo('beranda')}
              />
            )}
          </>
        )}
      </main>

      {/* Mobile Fixed Bottom Thumb Navigation Bar */}
      <nav
        aria-label="Navigasi Bawah Handphone"
        className={`md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 h-16 grid items-center ${
          isLoggedIn ? 'grid-cols-5' : 'grid-cols-3'
        }`}
      >
        {(isLoggedIn
          ? [
              { id: 'beranda' as const, label: 'Beranda', icon: Home },
              { id: 'materi' as const, label: 'Materi', icon: BookOpen },
              { id: 'kuis' as const, label: 'Kuis', icon: HelpCircle },
              { id: 'aduan' as const, label: 'Aduan', icon: ShieldAlert },
              { id: 'orang-tua' as const, label: 'Orang Tua', icon: Users },
            ]
          : [
              { id: 'beranda' as const, label: 'Beranda', icon: Home },
              { id: 'login-siswa' as const, label: 'Login Siswa', icon: GraduationCap },
              { id: 'login-guru' as const, label: 'Login Guru', icon: UserCheck },
            ]
        ).map((item) => {
          const Icon = item.icon;
          const active =
            screen === item.id || (screen === 'login-gate' && pendingMenu === item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateTo(item.id)}
              className={`h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors ${
                active ? 'text-sky-700' : 'text-slate-500'
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span className="truncate max-w-full px-1">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
