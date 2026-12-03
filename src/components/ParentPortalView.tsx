import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Clock,
  GraduationCap,
  Heart,
  Mail,
  Phone,
  RefreshCw,
  ShieldCheck,
  Smile,
  Star,
  UserCheck,
} from 'lucide-react';
import { APP_IMAGES } from '../constants/assets';
import type { ParentChildIncidentDTO, ParentChildReportDTO, StudentAccount } from '../types';
import { SafeImage } from './SafeImage';

interface SchoolContactInfo {
  schoolName: string;
  phone: string;
  email: string;
  consultationHours: string;
}

interface ParentPortalViewProps {
  student: StudentAccount | null;
  studentToken: string | null;
  isTeacherMode: boolean;
  onOpenTeacherDashboard: () => void;
  onOpenStudentLogin: () => void;
  onBackHome: () => void;
}

function buildLevelBreakdownSummary(incidents: ParentChildIncidentDTO[]): string {
  const counts: Record<'Ringan' | 'Sedang' | 'Berat', number> = {
    Ringan: 0,
    Sedang: 0,
    Berat: 0,
  };
  for (const inc of incidents) {
    counts[inc.level] += 1;
  }

  const parts: string[] = [];
  if (counts.Ringan > 0) {
    parts.push(
      `${counts.Ringan} pelanggaran ringan (${counts.Ringan * 1} poin)`
    );
  }
  if (counts.Sedang > 0) {
    parts.push(
      `${counts.Sedang} pelanggaran sedang (${counts.Sedang * 2} poin)`
    );
  }
  if (counts.Berat > 0) {
    parts.push(
      `${counts.Berat} pelanggaran berat (${counts.Berat * 3} poin)`
    );
  }
  return parts.join(', ');
}

export function ParentPortalView({
  student,
  studentToken,
  isTeacherMode,
  onOpenTeacherDashboard,
  onOpenStudentLogin,
  onBackHome,
}: ParentPortalViewProps) {
  const [report, setReport] = useState<ParentChildReportDTO | null>(null);
  const [schoolContact, setSchoolContact] = useState<SchoolContactInfo>({
    schoolName: 'SDN Paluhombo 02',
    phone: '',
    email: '',
    consultationHours: '',
  });
  const [loading, setLoading] = useState(Boolean(student && studentToken));
  const [error, setError] = useState('');

  const loadMyViolations = useCallback(async () => {
    if (!student || !studentToken) {
      setReport(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/student/me/violations', {
        headers: {
          Authorization: `Bearer ${studentToken}`,
        },
        cache: 'no-store',
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'Gagal memuat informasi perkembangan anak.');
        return;
      }
      const data = await res.json();
      setReport(data.report || null);
      if (data.schoolContact) {
        setSchoolContact(data.schoolContact);
      }
    } catch {
      setError('Tidak dapat terhubung ke server saat ini. Silakan coba muat ulang.');
    } finally {
      setLoading(false);
    }
  }, [student, studentToken]);

  useEffect(() => {
    void loadMyViolations();
  }, [loadMyViolations]);

  useEffect(() => {
    if (!student || !studentToken) return;
    const handleFocusRefresh = () => {
      if (document.visibilityState === 'visible') {
        void loadMyViolations();
      }
    };
    window.addEventListener('focus', handleFocusRefresh);
    document.addEventListener('visibilitychange', handleFocusRefresh);
    return () => {
      window.removeEventListener('focus', handleFocusRefresh);
      document.removeEventListener('visibilitychange', handleFocusRefresh);
    };
  }, [student, studentToken, loadMyViolations]);

  const breakdownSummary = useMemo(
    () => (report ? buildLevelBreakdownSummary(report.incidents) : ''),
    [report]
  );

  return (
    <div className="space-y-6">
      {/* Navigasi Kembali & Segarkan Data */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 min-h-[44px] px-2 text-sm font-bold text-sky-700"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          <span>Kembali ke Area Siswa</span>
        </button>

        {student && studentToken && (
          <button
            type="button"
            onClick={() => void loadMyViolations()}
            disabled={loading}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-bold text-slate-800"
          >
            <RefreshCw
              className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{loading ? 'Memuat...' : 'Perbarui Data'}</span>
          </button>
        )}
      </div>

      {/* Header Ramah Keluarga */}
      <section className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 flex items-start gap-4">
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
        <div className="space-y-1">
          <p className="text-xs font-bold text-emerald-700">
            Area Siswa · {schoolContact.schoolName || 'SDN Paluhombo 02'}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Informasi Orang Tua
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Pantau perkembangan karakter dan informasi poin pelanggaran anak sesuai akun siswa yang
            sedang digunakan.
          </p>
        </div>
      </section>

      {/* Mode Pratinjau Guru Tanpa Akun Siswa */}
      {(!student || !studentToken) && isTeacherMode ? (
        <section className="card-3d rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-start gap-3">
            <UserCheck className="w-5 h-5 text-sky-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="text-lg font-extrabold text-slate-900">
                Menu Ini Menampilkan Catatan Akun Siswa yang Sedang Masuk
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Demi menjaga privasi setiap anak, halaman Informasi Orang Tua hanya memuat catatan
                pelanggaran terkonfirmasi milik satu akun siswa yang sedang login dan tidak
                menampilkan daftar seluruh siswa di sini.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onOpenTeacherDashboard}
              className="btn-3d-primary min-h-[46px] rounded-2xl bg-slate-900 text-white px-5 text-sm font-bold"
            >
              Buka Dashboard Guru (Rekap 47 Siswa)
            </button>
            <button
              type="button"
              onClick={onOpenStudentLogin}
              className="min-h-[46px] inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 text-sm font-bold text-slate-800"
            >
              <GraduationCap className="w-4 h-4 text-sky-700" aria-hidden="true" />
              <span>Masuk Sebagai Siswa</span>
            </button>
          </div>
        </section>
      ) : loading && !report ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-6 text-sm text-slate-600">
          Memuat catatan perkembangan karakter anak...
        </div>
      ) : error ? (
        <div className="rounded-3xl bg-rose-50 border border-rose-200 p-5 space-y-3 text-rose-950">
          <p className="text-sm font-bold">{error}</p>
          <button
            type="button"
            onClick={() => void loadMyViolations()}
            className="min-h-[44px] rounded-xl bg-rose-700 text-white px-4 text-xs font-bold"
          >
            Coba Muat Ulang
          </button>
        </div>
      ) : (
        report && (
          <div className="space-y-5">
            {/* Identitas Siswa & Akumulasi Poin Terkonfirmasi Guru */}
            <section
              aria-label="Ringkasan Data Siswa"
              className="card-3d rounded-3xl p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-sky-700 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Catatan Pribadi Akun Siswa</span>
                  </p>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">
                    {report.fullName}
                  </h2>
                  <p className="text-sm font-semibold text-slate-600 font-mono tabular-nums">
                    Kelas {report.grade}
                  </p>
                </div>
                <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
                  Hanya pelanggaran yang telah diperiksa dan dikonfirmasi guru yang dihitung. Aduan
                  yang masih diperiksa tidak menambah poin.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
                  <p className="text-xs font-semibold text-slate-600">
                    Jumlah Pelanggaran Terkonfirmasi
                  </p>
                  <p className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-slate-900 mt-1">
                    {report.verifiedIncidentCount} kejadian
                  </p>
                </div>

                <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4">
                  <p className="text-xs font-semibold text-sky-900">Total Akumulasi Poin</p>
                  <p className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-sky-700 mt-1">
                    {report.totalPoints} poin
                  </p>
                  <p className="text-[11px] text-sky-800 mt-0.5">
                    Ringan = 1 poin · Sedang = 2 poin · Berat = 3 poin
                  </p>
                </div>
              </div>
            </section>

            {/* KONDISI 0 POIN: KARTU APRESIASI POSITIF DENGAN ILUSTRASI ANAK CERIA */}
            {report.totalPoints === 0 && report.verifiedIncidentCount === 0 ? (
              <section
                aria-label="Kartu Apresiasi Karakter Baik"
                className="rounded-3xl bg-gradient-to-br from-emerald-50 via-white to-amber-50 border border-emerald-200 overflow-hidden shadow-xs"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                  <div className="lg:col-span-5 relative h-52 sm:h-64 lg:h-auto bg-amber-50">
                    <SafeImage
                      src={APP_IMAGES.celebration}
                      alt="Ilustrasi anak-anak SD ceria bersahabat di sekolah aman"
                      className="w-full h-full object-cover"
                      fallbackTitle="Anak Hebat SAHABAT"
                    />
                  </div>

                  <div className="lg:col-span-7 p-6 sm:p-7 flex flex-col justify-center gap-4">
                    <div className="flex items-center gap-3" aria-hidden="true">
                      <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
                        <Star className="w-5 h-5 fill-amber-500" />
                      </div>
                      <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
                        <Heart className="w-5 h-5 fill-rose-500" />
                      </div>
                      <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center">
                        <Smile className="w-5 h-5" />
                      </div>
                    </div>

                    <h3 className="text-lg sm:text-xl font-extrabold text-emerald-950 leading-snug">
                      SELAMAT! ANAK ANDA MEMILIKI KARAKTER DAN KEPRIBADIAN YANG BAIK.
                    </h3>

                    <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                      Terima kasih telah membimbing dan mendampingi anak untuk terus bersikap jujur,
                      saling menghargai, bertanggung jawab, serta menjadi teman yang baik bagi
                      sesama. Mari terus pertahankan kebiasaan positif ini!
                    </p>
                  </div>
                </div>
              </section>
            ) : (
              /* KONDISI >= 1 PELANGGARAN TERKONFIRMASI: RIWAYAT PEMBINAAN POSITIF & NETRAL */
              <section
                aria-label="Riwayat Pelanggaran Terkonfirmasi Guru"
                className="space-y-4"
              >
                <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 space-y-1.5">
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                    Riwayat Pelanggaran Terkonfirmasi Guru
                  </h3>
                  <p className="text-xs sm:text-sm text-sky-950 font-semibold leading-relaxed">
                    Jumlah pelanggaran: <span className="font-mono tabular-nums">{report.verifiedIncidentCount} kejadian</span> · Total poin:{' '}
                    <span className="font-mono tabular-nums">{report.totalPoints} poin</span>
                    {breakdownSummary ? ` (${breakdownSummary})` : ''}.
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Catatan ini disajikan sebagai bahan pendampingan bersama antara guru dan orang
                    tua agar siswa terus belajar bersikap peduli, saling menghormati, dan
                    bertanggung jawab.
                  </p>
                </div>

                <div className="space-y-3">
                  {report.incidents.map((inc) => (
                    <article
                      key={inc.id}
                      className="rounded-3xl bg-white border border-slate-200 p-5 space-y-3 text-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                        <span className="font-mono tabular-nums text-slate-600">
                          Tanggal Kejadian: {inc.incidentDate}
                        </span>
                        <span
                          className={
                            inc.handlingStatus === 'Selesai'
                              ? 'text-emerald-700'
                              : 'text-amber-700'
                          }
                        >
                          Status Pembinaan: {inc.handlingStatus}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-xs sm:text-sm">
                        <div>
                          <p className="text-slate-500 text-xs font-semibold">
                            Kategori Pelanggaran
                          </p>
                          <p className="font-bold text-slate-900 mt-0.5">{inc.category}</p>
                        </div>
                        <div>
                          <p className="text-slate-500 text-xs font-semibold">
                            Tingkat Pelanggaran
                          </p>
                          <p className="font-bold text-slate-900 mt-0.5">{inc.level}</p>
                        </div>
                        <div>
                          <p className="text-slate-500 text-xs font-semibold">Jumlah Poin</p>
                          <p className="font-extrabold font-mono tabular-nums text-sky-700 mt-0.5">
                            {inc.points} poin
                          </p>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <p className="text-slate-800 leading-relaxed">
                          <strong>Keterangan Pembinaan:</strong> {inc.summary}
                        </p>
                        <p className="text-slate-700 leading-relaxed">
                          <strong>Tindak Lanjut Pembinaan Guru:</strong> {inc.followUpAction}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </div>
        )
      )}

      {/* Informasi Kontak Konsultasi Sekolah (Tanpa Data Siswa Lain atau Rekap Sekolah) */}
      <section className="rounded-3xl bg-white border border-slate-200 p-5 space-y-3">
        <h3 className="text-base font-extrabold text-slate-900">Hubungi Sekolah / Wali Kelas</h3>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Untuk pendampingan karakter anak atau konsultasi bersama wali kelas, silakan menghubungi
          pihak <strong>{schoolContact.schoolName || 'SDN Paluhombo 02'}</strong>.
        </p>

        {schoolContact.phone || schoolContact.email || schoolContact.consultationHours ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm">
            {schoolContact.phone && (
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-bold text-slate-700">Telepon / WhatsApp Sekolah</p>
                  <p className="font-mono tabular-nums text-slate-900 mt-0.5">
                    {schoolContact.phone}
                  </p>
                </div>
              </div>
            )}
            {schoolContact.email && (
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-bold text-slate-700">Email Resmi Sekolah</p>
                  <p className="text-slate-900 break-all mt-0.5">{schoolContact.email}</p>
                </div>
              </div>
            )}
            {schoolContact.consultationHours && (
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-bold text-slate-700">Jadwal Konsultasi Guru</p>
                  <p className="text-slate-900 mt-0.5">{schoolContact.consultationHours}</p>
                </div>
              </div>
            )}
          </div>
        ) : (
          <p className="text-xs text-slate-500">
            Orang tua atau wali dapat menemui wali kelas secara langsung di sekolah pada jam
            belajar untuk berdiskusi mengenai perkembangan anak.
          </p>
        )}
      </section>
    </div>
  );
}
