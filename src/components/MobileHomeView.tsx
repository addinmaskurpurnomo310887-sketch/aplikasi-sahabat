import {
  BookOpen,
  ChevronRight,
  GraduationCap,
  HelpCircle,
  Lock,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import { APP_IMAGES } from '../constants/assets';
import type { StudentAccount } from '../types';
import { SafeImage } from './SafeImage';

export type AppScreen =
  | 'beranda'
  | 'login-siswa'
  | 'login-guru'
  | 'orang-tua'
  | 'login-gate'
  | 'materi'
  | 'kuis'
  | 'aduan';

interface MobileHomeViewProps {
  student: StudentAccount | null;
  isTeacherMode: boolean;
  isLoggedIn: boolean;
  onNavigate: (screen: AppScreen) => void;
}

export function MobileHomeView({
  student,
  isTeacherMode,
  isLoggedIn,
  onNavigate,
}: MobileHomeViewProps) {
  return (
    <div className="space-y-6">
      {/* Bagian Tengah: Ilustrasi Maskot + Anak Sekolah + Slogan */}
      <section className="rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 relative h-52 sm:h-64 lg:h-auto lg:min-h-[300px] bg-sky-50">
            <SafeImage
              src={APP_IMAGES.heroSchool}
              alt="Anak-anak SD Indonesia bersahabat di sekolah"
              className="w-full h-full object-cover"
              fallbackTitle="Sekolah Aman SAHABAT"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-slate-900/55 via-transparent to-transparent"
              aria-hidden="true"
            />
            <div className="absolute bottom-3 left-3 flex items-center gap-2.5 rounded-2xl bg-white/95 border border-white p-2 shadow-md">
              <div className="w-12 h-12 rounded-xl overflow-hidden bg-sky-100 shrink-0">
                <SafeImage
                  src={APP_IMAGES.mascotRobot}
                  alt="Maskot Robot SAHABAT"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="pr-2">
                <p className="text-xs font-extrabold text-sky-700">Robot SAHABAT</p>
                <p className="text-[11px] font-medium text-slate-700">Teman Belajar SD</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 p-5 sm:p-7 flex flex-col justify-center gap-3">
            {student ? (
              <p className="text-xs font-bold text-emerald-700">
                Selamat belajar, {student.fullName} · Kelas {student.grade} (Absen{' '}
                {student.absentNumber})
              </p>
            ) : isTeacherMode ? (
              <p className="text-xs font-bold text-emerald-700">
                Sedang masuk sebagai Guru · Akses penuh Area Siswa &amp; Dashboard Guru
              </p>
            ) : (
              <p className="text-xs font-bold text-sky-700">
                Siswa SD Kelas 1–6 &amp; Guru · SDN Paluhombo 02
              </p>
            )}

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
              {student
                ? `Halo, ${student.fullName.split(' ')[0]}!`
                : isTeacherMode
                  ? 'Halo, Bapak/Ibu Guru!'
                  : 'Halo, Sahabat!'}
            </h1>

            <p className="text-base sm:text-lg font-extrabold text-sky-700">
              Berani Peduli, Berani Melindungi.
            </p>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Belajar Menghargai, Berteman Tanpa Menyakiti. Mari bersama menjaga sekolah tetap aman,
              ramah, dan menyenangkan untuk semua anak.
            </p>

            {!isLoggedIn && (
              <div className="rounded-2xl bg-sky-50 border border-sky-200 px-3.5 py-2.5 text-xs font-semibold text-sky-950 flex items-center gap-2">
                <Lock className="w-4 h-4 text-sky-700 shrink-0" aria-hidden="true" />
                <span>
                  Silakan masuk melalui Login Siswa atau Login Guru untuk memulai.
                </span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Beranda Utama Sebelum Login: Hanya Login Siswa dan Login Guru */}
      {!isLoggedIn ? (
        <section
          aria-label="Akses Utama Beranda"
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <button
            type="button"
            onClick={() => onNavigate('login-siswa')}
            className="card-3d card-3d-interactive w-full min-h-[104px] rounded-3xl p-5 flex items-center justify-between gap-4 text-left cursor-pointer active:scale-[0.99]"
          >
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-sky-600 text-white flex items-center justify-center shrink-0">
                <GraduationCap className="w-7 h-7" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">LOGIN SISWA</h2>
                <p className="text-sm text-slate-600 leading-snug">
                  Masuk sebagai siswa untuk mengakses area belajar dan layanan sekolah.
                </p>
              </div>
            </div>
            <ChevronRight className="w-6 h-6 text-slate-400 shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('login-guru')}
            className="card-3d card-3d-interactive w-full min-h-[104px] rounded-3xl p-5 flex items-center justify-between gap-4 text-left cursor-pointer active:scale-[0.99]"
          >
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                <UserCheck className="w-7 h-7" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">LOGIN GURU</h2>
                <p className="text-sm text-slate-600 leading-snug">
                  Masuk ke dashboard pengelolaan siswa, aduan, dan catatan poin pelanggaran.
                </p>
              </div>
            </div>
            <ChevronRight className="w-6 h-6 text-slate-400 shrink-0" aria-hidden="true" />
          </button>
        </section>
      ) : (
        /* Area Siswa (Setelah Login Siswa atau Login Guru): Materi, Kuis, Aduan, dan Informasi Orang Tua */
        <section aria-label="Menu Area Siswa" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <h2 className="text-base font-extrabold text-slate-900">Menu Utama Siswa</h2>
            {isTeacherMode && (
              <button
                type="button"
                onClick={() => onNavigate('login-guru')}
                className="min-h-[38px] rounded-xl bg-slate-900 text-white px-3.5 text-xs font-bold"
              >
                Buka Dashboard Guru
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => onNavigate('materi')}
              className="card-3d card-3d-interactive w-full min-h-[96px] rounded-3xl p-5 flex items-center justify-between gap-4 text-left cursor-pointer active:scale-[0.99]"
            >
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-sky-600 text-white flex items-center justify-center shrink-0">
                  <BookOpen className="w-7 h-7" aria-hidden="true" />
                </div>
                <div className="space-y-0.5">
                  <h3 className="text-lg font-extrabold text-slate-900">MATERI</h3>
                  <p className="text-sm text-slate-600">
                    12 bab belajar anti-bullying yang mudah dipahami.
                  </p>
                </div>
              </div>
              <ChevronRight className="w-6 h-6 text-slate-400 shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('kuis')}
              className="card-3d card-3d-interactive w-full min-h-[96px] rounded-3xl p-5 flex items-center justify-between gap-4 text-left cursor-pointer active:scale-[0.99]"
            >
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                  <HelpCircle className="w-7 h-7" aria-hidden="true" />
                </div>
                <div className="space-y-0.5">
                  <h3 className="text-lg font-extrabold text-slate-900">KUIS</h3>
                  <p className="text-sm text-slate-600">
                    6 permainan &amp; latihan seru melatih empati.
                  </p>
                </div>
              </div>
              <ChevronRight className="w-6 h-6 text-slate-400 shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('aduan')}
              className="card-3d card-3d-interactive w-full min-h-[96px] rounded-3xl p-5 flex items-center justify-between gap-4 text-left cursor-pointer active:scale-[0.99]"
            >
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-rose-600 text-white flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-7 h-7" aria-hidden="true" />
                </div>
                <div className="space-y-0.5">
                  <h3 className="text-lg font-extrabold text-slate-900">ADUAN</h3>
                  <p className="text-sm text-slate-600">
                    Bercerita aman dan rahasia kepada guru pendamping.
                  </p>
                </div>
              </div>
              <ChevronRight className="w-6 h-6 text-slate-400 shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('orang-tua')}
              className="card-3d card-3d-interactive w-full min-h-[96px] rounded-3xl p-5 flex items-center justify-between gap-4 text-left cursor-pointer active:scale-[0.99]"
            >
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-7 h-7"
                    aria-hidden="true"
                  >
                    <circle cx="8" cy="6" r="2.5" />
                    <path d="M4 20v-4a4 4 0 0 1 8 0v4" />
                    <circle cx="17" cy="10" r="2" />
                    <path d="M14 20v-2.5a3 3 0 0 1 6 0V20" />
                  </svg>
                </div>
                <div className="space-y-0.5">
                  <h3 className="text-lg font-extrabold text-slate-900">INFORMASI ORANG TUA</h3>
                  <p className="text-sm text-slate-600 leading-snug">
                    Pantau perkembangan karakter dan informasi poin pelanggaran anak.
                  </p>
                </div>
              </div>
              <ChevronRight className="w-6 h-6 text-slate-400 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {/* Bagian Bawah Beranda */}
      <section className="rounded-2xl bg-white border border-slate-200 px-5 py-4 text-center space-y-1">
        <p className="text-xs sm:text-sm font-bold text-slate-800">
          SAHABAT – Sekolah Aman, Harmonis, dan Bebas Perundungan
        </p>
        <p className="text-xs text-slate-500">
          Karya Addin Maskur Purnomo, S.Pd – SDN Paluhombo 02
        </p>
      </section>
    </div>
  );
}
