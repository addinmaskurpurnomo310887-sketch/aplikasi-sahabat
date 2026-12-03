import { ArrowLeft, Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { APP_IMAGES } from '../constants/assets';
import { SafeImage } from './SafeImage';

export type ProtectedMenu = 'materi' | 'kuis' | 'aduan' | 'orang-tua';

interface LoginRequiredGateProps {
  targetMenu: ProtectedMenu;
  onChooseStudentLogin: () => void;
  onChooseTeacherLogin: () => void;
  onBackHome: () => void;
}

const MENU_COPY: Record<ProtectedMenu, { title: string; reason: string }> = {
  materi: {
    title: 'Menu Materi',
    reason: 'Supaya kemajuan belajarmu dan kelasmu tersimpan dengan aman.',
  },
  kuis: {
    title: 'Menu Kuis',
    reason: 'Supaya soal sesuai kelasmu dan hasil latihanmu tercatat rapi.',
  },
  aduan: {
    title: 'Menu Aduan',
    reason: 'Supaya aduanmu terjaga kerahasiaannya dan bisa langsung ditangani guru.',
  },
  'orang-tua': {
    title: 'Menu Informasi Orang Tua',
    reason: 'Supaya hanya menampilkan catatan perkembangan karakter dan poin milik akunmu sendiri.',
  },
};

export function LoginRequiredGate({
  targetMenu,
  onChooseStudentLogin,
  onChooseTeacherLogin,
  onBackHome,
}: LoginRequiredGateProps) {
  const copy = MENU_COPY[targetMenu];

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
        <div className="relative w-20 h-20 mx-auto">
          <div className="w-20 h-20 rounded-3xl overflow-hidden border-2 border-sky-200 bg-sky-50">
            <SafeImage
              src={APP_IMAGES.mascotRobot}
              alt="Maskot Robot SAHABAT"
              className="w-full h-full object-cover"
            />
          </div>
          <div
            className="absolute -bottom-1.5 -right-1.5 w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-sm border-2 border-white"
            aria-hidden="true"
          >
            <Lock className="w-4 h-4" />
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-extrabold uppercase tracking-wider text-sky-700">
            {copy.title}
          </p>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Yuk, Login Dulu Sebelum Masuk!
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Untuk mengakses <strong>Materi, Kuis, Aduan, dan Informasi Orang Tua</strong>, kamu perlu
            masuk sebagai <strong>Siswa</strong> atau <strong>Guru</strong> terlebih dahulu.{' '}
            {copy.reason}
          </p>
        </div>

        <div className="space-y-3 pt-1">
          <button
            type="button"
            onClick={onChooseStudentLogin}
            className="btn-3d-primary w-full min-h-[54px] inline-flex items-center justify-center gap-2.5 rounded-2xl bg-sky-600 text-white font-extrabold text-base"
          >
            <UserCheck className="w-5 h-5" aria-hidden="true" />
            <span>Login Siswa</span>
          </button>

          <button
            type="button"
            onClick={onChooseTeacherLogin}
            className="w-full min-h-[52px] inline-flex items-center justify-center gap-2.5 rounded-2xl border-2 border-slate-300 bg-white text-slate-900 font-extrabold text-base active:scale-[0.99]"
          >
            <ShieldCheck className="w-5 h-5 text-slate-700" aria-hidden="true" />
            <span>Login Guru</span>
          </button>
        </div>
      </div>
    </div>
  );
}
