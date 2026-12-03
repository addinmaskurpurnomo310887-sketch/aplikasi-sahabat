import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ClipboardEdit,
  Download,
  FileSpreadsheet,
  History,
  Link2,
  Plus,
  Search,
  ShieldAlert,
  UserPlus,
} from 'lucide-react';
import type { RosterStudent } from '../constants/studentRoster';
import type {
  GradeLevel,
  HelpReport,
  ParentHandlingStatus,
  ReportWhat,
  ViolationAuditEntry,
  ViolationCategory,
  ViolationLevel,
  ViolationRecord,
  ViolationVerificationStatus,
} from '../types';
import {
  exportRecapExcel,
  exportRecapPdf,
  exportStudentHistoryExcel,
  exportStudentHistoryPdf,
  type RecapRowData,
} from '../utils/violationExport';

type ViolationSubTab = 'rekap' | 'tambah' | 'riwayat' | 'audit';
type RecapSortMode = 'name-asc' | 'points-desc' | 'points-asc' | 'class-absent';

const VIOLATION_CATEGORIES: ViolationCategory[] = [
  'Verbal (Mengejek / Menghina)',
  'Fisik (Memukul / Mendorong)',
  'Sosial (Mengucilkan / Mengabaikan)',
  'Ancaman / Intimidasi',
  'Siber / Internet',
  'Lainnya',
];

const LEVEL_POINTS_MAP: Record<ViolationLevel, 1 | 2 | 3> = {
  Ringan: 1,
  Sedang: 2,
  Berat: 3,
};

const STATUS_OPTIONS: ViolationVerificationStatus[] = [
  'Menunggu Pemeriksaan',
  'Dalam Pemeriksaan',
  'Terverifikasi',
  'Dibatalkan / Tidak Terbukti',
];

function mapReportWhatToCategory(what: ReportWhat): ViolationCategory {
  switch (what) {
    case 'Diejek atau dihina':
      return 'Verbal (Mengejek / Menghina)';
    case 'Dipukul atau didorong':
      return 'Fisik (Memukul / Mendorong)';
    case 'Dikucilkan':
      return 'Sosial (Mengucilkan / Mengabaikan)';
    case 'Diancam':
      return 'Ancaman / Intimidasi';
    case 'Diganggu melalui internet':
      return 'Siber / Internet';
    default:
      return 'Lainnya';
  }
}

function generateIncidentId(dateStr: string): string {
  const clean = dateStr.replace(/-/g, '') || new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const code = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `KEJ-${clean}-${code}`;
}

interface TeacherViolationsSectionProps {
  teacherToken: string;
  teacherUsername: string;
  schoolName: string;
  dashboardGradeFilter: number;
  prefillReport: HelpReport | null;
  onClearPrefillReport: () => void;
  onShowToast: (msg: string) => void;
  onUnauthorized: () => void;
}

export function TeacherViolationsSection({
  teacherToken,
  teacherUsername,
  schoolName,
  dashboardGradeFilter,
  prefillReport,
  onClearPrefillReport,
  onShowToast,
  onUnauthorized,
}: TeacherViolationsSectionProps) {
  const [subTab, setSubTab] = useState<ViolationSubTab>(prefillReport ? 'tambah' : 'rekap');
  const [loading, setLoading] = useState(true);
  const [roster, setRoster] = useState<RosterStudent[]>([]);
  const [rosterCount, setRosterCount] = useState(0);
  const [rosterComplete, setRosterComplete] = useState(true);
  const [violations, setViolations] = useState<ViolationRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<ViolationAuditEntry[]>([]);

  // Filters for Rekap & Riwayat
  const [gradeFilter, setGradeFilter] = useState<number>(dashboardGradeFilter);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortMode, setSortMode] = useState<RecapSortMode>('class-absent');

  // Individual Student History selection
  const [historyStudentId, setHistoryStudentId] = useState<string>('');

  // Form Tambah Pelanggaran (1 Siswa per Pengisian)
  const [formGradeFilter, setFormGradeFilter] = useState<number>(0);
  const [formSearch, setFormSearch] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [incidentDate, setIncidentDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [category, setCategory] = useState<ViolationCategory>('Verbal (Mengejek / Menghina)');
  const [level, setLevel] = useState<ViolationLevel>('Ringan');
  const [chronology, setChronology] = useState('');
  const [followUpAction, setFollowUpAction] = useState('');
  const [statusPemeriksaan, setStatusPemeriksaan] =
    useState<ViolationVerificationStatus>('Menunggu Pemeriksaan');
  const [recordedBy, setRecordedBy] = useState(teacherUsername || 'admin');
  const [incidentGroupId, setIncidentGroupId] = useState('');
  const [sourceReportId, setSourceReportId] = useState<string | undefined>(undefined);
  const [parentApproved, setParentApproved] = useState(true);
  const [parentSummary, setParentSummary] = useState('');
  const [parentHandlingStatus, setParentHandlingStatus] =
    useState<ParentHandlingStatus>('Sedang ditangani');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Inline Edit / Correction state inside Riwayat Individu
  const [editingRecord, setEditingRecord] = useState<ViolationRecord | null>(null);
  const [editDate, setEditDate] = useState('');
  const [editCategory, setEditCategory] = useState<ViolationCategory>('Verbal (Mengejek / Menghina)');
  const [editLevel, setEditLevel] = useState<ViolationLevel>('Ringan');
  const [editStatus, setEditStatus] =
    useState<ViolationVerificationStatus>('Menunggu Pemeriksaan');
  const [editChronology, setEditChronology] = useState('');
  const [editFollowUp, setEditFollowUp] = useState('');
  const [editRecordedBy, setEditRecordedBy] = useState('');
  const [editGroupId, setEditGroupId] = useState('');
  const [editParentApproved, setEditParentApproved] = useState(false);
  const [editParentSummary, setEditParentSummary] = useState('');
  const [editParentHandlingStatus, setEditParentHandlingStatus] =
    useState<ParentHandlingStatus>('Sedang ditangani');
  const [auditReason, setAuditReason] = useState('');
  const [editError, setEditError] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const loadViolationsData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/teacher/violations', {
        headers: { Authorization: `Bearer ${teacherToken}` },
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      if (!res.ok) return;
      const data = await res.json();
      setRoster(data.studentsRoster || []);
      setRosterCount(Number(data.rosterCount ?? 0));
      setRosterComplete(Boolean(data.rosterComplete));
      setViolations(data.violations || []);
      setAuditLogs(data.auditLogs || []);
    } finally {
      setLoading(false);
    }
  }, [teacherToken, onUnauthorized]);

  useEffect(() => {
    void loadViolationsData();
  }, [loadViolationsData]);

  useEffect(() => {
    setGradeFilter(dashboardGradeFilter);
  }, [dashboardGradeFilter]);

  useEffect(() => {
    if (prefillReport) {
      setSubTab('tambah');
      setSourceReportId(prefillReport.id);
      setCategory(mapReportWhatToCategory(prefillReport.whatHappened));
      setChronology(
        `Tindak lanjut aduan (${prefillReport.whereHappened}, ${prefillReport.whenHappened}): ${prefillReport.story}`
      );
      setStatusPemeriksaan('Dalam Pemeriksaan');
      setSelectedStudentId('');
      setIncidentGroupId(generateIncidentId(new Date().toISOString().slice(0, 10)));
      if (prefillReport.reporterGrade) {
        setFormGradeFilter(prefillReport.reporterGrade);
      }
      setFormError('');
    }
  }, [prefillReport]);

  const formSelectableStudents = useMemo(() => {
    const q = formSearch.trim().toLowerCase();
    return roster.filter(
      (s) =>
        (formGradeFilter === 0 || s.grade === formGradeFilter) &&
        (!q || s.fullName.toLowerCase().includes(q))
    );
  }, [roster, formGradeFilter, formSearch]);

  const selectedStudent = useMemo(
    () => roster.find((s) => s.id === selectedStudentId) ?? null,
    [roster, selectedStudentId]
  );

  const recentGroupIds = useMemo(() => {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const v of violations) {
      if (v.incidentGroupId && !seen.has(v.incidentGroupId)) {
        seen.add(v.incidentGroupId);
        out.push(v.incidentGroupId);
      }
      if (out.length >= 6) break;
    }
    return out;
  }, [violations]);

  const violationsInDateRange = useMemo(() => {
    return violations.filter((v) => {
      if (dateFrom && v.incidentDate < dateFrom) return false;
      if (dateTo && v.incidentDate > dateTo) return false;
      return true;
    });
  }, [violations, dateFrom, dateTo]);

  const recapRows: RecapRowData[] = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filteredRoster = roster.filter(
      (s) =>
        (gradeFilter === 0 || s.grade === gradeFilter) &&
        (!q || s.fullName.toLowerCase().includes(q))
    );

    const rowsWithoutNo = filteredRoster.map((s) => {
      const verifiedForStudent = violationsInDateRange.filter(
        (v) => v.studentId === s.id && v.statusPemeriksaan === 'Terverifikasi'
      );
      const totalPoints = verifiedForStudent.reduce((acc, v) => acc + v.points, 0);
      const latestFollowUp = verifiedForStudent[0]?.followUpAction || 'Belum ada catatan';
      return {
        studentId: s.id,
        fullName: s.fullName,
        grade: s.grade,
        absentNumber: s.absentNumber,
        verifiedCount: verifiedForStudent.length,
        totalPoints,
        followUpSummary: latestFollowUp,
      };
    });

    const sorted = [...rowsWithoutNo].sort((a, b) => {
      if (sortMode === 'name-asc') {
        return a.fullName.localeCompare(b.fullName, 'id');
      }
      if (sortMode === 'points-desc') {
        return b.totalPoints - a.totalPoints || a.grade - b.grade || a.absentNumber - b.absentNumber;
      }
      if (sortMode === 'points-asc') {
        return a.totalPoints - b.totalPoints || a.grade - b.grade || a.absentNumber - b.absentNumber;
      }
      return a.grade - b.grade || a.absentNumber - b.absentNumber;
    });

    return sorted.map((item, idx) => ({
      no: idx + 1,
      ...item,
    }));
  }, [roster, gradeFilter, searchQuery, violationsInDateRange, sortMode]);

  const historyStudent = useMemo(
    () => roster.find((s) => s.id === historyStudentId) ?? null,
    [roster, historyStudentId]
  );

  const historyStudentRecords = useMemo(() => {
    if (!historyStudentId) return [];
    return violationsInDateRange.filter((v) => v.studentId === historyStudentId);
  }, [violationsInDateRange, historyStudentId]);

  const historyVerifiedStats = useMemo(() => {
    const verified = historyStudentRecords.filter((r) => r.statusPemeriksaan === 'Terverifikasi');
    return {
      count: verified.length,
      points: verified.reduce((acc, r) => acc + r.points, 0),
    };
  }, [historyStudentRecords]);

  const totalVerifiedRecordsCount = useMemo(
    () => violationsInDateRange.filter((v) => v.statusPemeriksaan === 'Terverifikasi').length,
    [violationsInDateRange]
  );

  const totalPendingRecordsCount = useMemo(
    () =>
      violationsInDateRange.filter(
        (v) =>
          v.statusPemeriksaan === 'Menunggu Pemeriksaan' ||
          v.statusPemeriksaan === 'Dalam Pemeriksaan'
      ).length,
    [violationsInDateRange]
  );

  const exportMeta = useMemo(() => {
    const filterLabel = gradeFilter === 0 ? 'Semua Kelas (1–6)' : `Kelas ${gradeFilter}`;
    const periodLabel =
      dateFrom && dateTo
        ? `${dateFrom} s.d. ${dateTo}`
        : dateFrom
          ? `Mulai ${dateFrom}`
          : dateTo
            ? `Sampai ${dateTo}`
            : 'Semua Waktu';
    return {
      schoolName: schoolName || 'SDN Paluhombo 02',
      filterLabel,
      periodLabel,
    };
  }, [gradeFilter, dateFrom, dateTo, schoolName]);

  const submitViolation = async (keepIncidentForNextStudent: boolean) => {
    if (!rosterComplete || roster.length === 0) {
      setFormError(
        'Database 47 siswa belum lengkap atau belum tersedia. Silakan unggah kembali database siswa.'
      );
      return;
    }
    if (!selectedStudent) {
      setFormError('Pilih satu siswa terlebih dahulu dari database 47 siswa.');
      return;
    }
    if (chronology.trim().length < 8) {
      setFormError('Isi kronologi kejadian minimal 8 huruf.');
      return;
    }
    if (followUpAction.trim().length < 4) {
      setFormError('Isi tindak lanjut atau pembinaan minimal 4 huruf.');
      return;
    }
    if (recordedBy.trim().length < 2) {
      setFormError('Isi nama guru pencatat.');
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      const groupIdToSend = incidentGroupId.trim() || generateIncidentId(incidentDate);
      const res = await fetch('/api/teacher/violations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${teacherToken}`,
        },
        body: JSON.stringify({
          studentId: selectedStudent.id,
          incidentDate,
          category,
          level,
          chronology: chronology.trim(),
          followUpAction: followUpAction.trim(),
          statusPemeriksaan,
          recordedBy: recordedBy.trim(),
          incidentGroupId: groupIdToSend,
          sourceReportId,
          parentApproved,
          parentSummary: parentSummary.trim(),
          parentHandlingStatus,
        }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Gagal menyimpan catatan pelanggaran.');
        return;
      }

      await loadViolationsData();

      if (keepIncidentForNextStudent) {
        setSelectedStudentId('');
        setIncidentGroupId(data.violation?.incidentGroupId || groupIdToSend);
        setLevel('Ringan');
        setFollowUpAction('');
        setParentApproved(true);
        setParentSummary('');
        setParentHandlingStatus('Sedang ditangani');
        onShowToast(
          `Catatan untuk ${selectedStudent.fullName} tersimpan. Silakan pilih siswa berikutnya untuk ID Kejadian ${groupIdToSend}.`
        );
      } else {
        setSelectedStudentId('');
        setChronology('');
        setFollowUpAction('');
        setIncidentGroupId('');
        setSourceReportId(undefined);
        setParentApproved(true);
        setParentSummary('');
        setParentHandlingStatus('Sedang ditangani');
        onClearPrefillReport();
        setHistoryStudentId(selectedStudent.id);
        setSubTab('rekap');
        onShowToast(`Catatan pelanggaran ${selectedStudent.fullName} berhasil disimpan.`);
      }
    } catch {
      setFormError('Gagal menghubungi server. Coba lagi sebentar.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitViolation(false);
  };

  const startEditRecord = (rec: ViolationRecord) => {
    setEditingRecord(rec);
    setEditDate(rec.incidentDate);
    setEditCategory(rec.category);
    setEditLevel(rec.level);
    setEditStatus(rec.statusPemeriksaan);
    setEditChronology(rec.chronology);
    setEditFollowUp(rec.followUpAction);
    setEditRecordedBy(rec.recordedBy);
    setEditGroupId(rec.incidentGroupId);
    setEditParentApproved(Boolean(rec.parentApproved));
    setEditParentSummary(rec.parentSummary || '');
    setEditParentHandlingStatus(rec.parentHandlingStatus || 'Sedang ditangani');
    setAuditReason('');
    setEditError('');
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingRecord) return;
    if (auditReason.trim().length < 5) {
      setEditError('Isi alasan koreksi (minimal 5 huruf) untuk jejak audit.');
      return;
    }

    setSavingEdit(true);
    setEditError('');
    try {
      const res = await fetch(`/api/teacher/violations/${editingRecord.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${teacherToken}`,
        },
        body: JSON.stringify({
          incidentDate: editDate,
          category: editCategory,
          level: editLevel,
          statusPemeriksaan: editStatus,
          chronology: editChronology.trim(),
          followUpAction: editFollowUp.trim(),
          recordedBy: editRecordedBy.trim(),
          incidentGroupId: editGroupId.trim(),
          parentApproved: editParentApproved,
          parentSummary: editParentSummary.trim(),
          parentHandlingStatus: editParentHandlingStatus,
          auditReason: auditReason.trim(),
        }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setEditError(data.error || 'Gagal menyimpan koreksi catatan.');
        return;
      }
      setEditingRecord(null);
      await loadViolationsData();
      onShowToast('Koreksi catatan tersimpan beserta jejak audit.');
    } catch {
      setEditError('Tidak dapat terhubung ke server.');
    } finally {
      setSavingEdit(false);
    }
  };

  const openStudentHistory = (studentId: string) => {
    setHistoryStudentId(studentId);
    setEditingRecord(null);
    setSubTab('riwayat');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Alert if 47-student database is missing or incomplete
  if (!loading && (!rosterComplete || roster.length === 0)) {
    return (
      <div className="rounded-3xl bg-rose-50 border border-rose-300 p-6 space-y-3 text-rose-950">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-6 h-6 text-rose-700 shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <h2 className="text-lg font-extrabold">Database 47 Siswa Belum Tersedia Lengkap</h2>
            <p className="text-sm leading-relaxed">
              Saat ini sistem hanya membaca <strong>{rosterCount} siswa</strong> dari target resmi{' '}
              <strong>47 siswa</strong>. Sistem tidak membuat data contoh agar keaslian data tetap
              terjaga. Silakan unggah kembali atau pulihkan database 47 siswa sebelum mencatat
              pelanggaran.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Banner Privasi & Sub-Navigasi Sistem Pelanggaran */}
      <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 text-xs sm:text-sm text-sky-950 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <span>
          Catatan terverifikasi tampil di menu Informasi Orang Tua pada akun masing-masing siswa
          tanpa kronologi internal maupun data siswa lain.
        </span>
        <span className="font-mono tabular-nums text-xs font-bold text-sky-800 shrink-0">
          {rosterCount} siswa terdaftar · {totalVerifiedRecordsCount} terverifikasi ·{' '}
          {totalPendingRecordsCount} menunggu
        </span>
      </div>

      {/* Sub-Menu Tabs (Mobile-Friendly Thumb Targets) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <button
          type="button"
          onClick={() => setSubTab('rekap')}
          className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-2xl border px-3 py-2 text-xs sm:text-sm font-bold transition-colors ${
            subTab === 'rekap'
              ? 'bg-sky-600 text-white border-sky-700'
              : 'bg-white text-slate-800 border-slate-200'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Rekap 47 Siswa</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('tambah')}
          className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-2xl border px-3 py-2 text-xs sm:text-sm font-bold transition-colors ${
            subTab === 'tambah'
              ? 'bg-sky-600 text-white border-sky-700'
              : 'bg-white text-slate-800 border-slate-200'
          }`}
        >
          <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Catat 1 Siswa</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('riwayat')}
          className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-2xl border px-3 py-2 text-xs sm:text-sm font-bold transition-colors ${
            subTab === 'riwayat'
              ? 'bg-sky-600 text-white border-sky-700'
              : 'bg-white text-slate-800 border-slate-200'
          }`}
        >
          <History className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Riwayat Individu</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('audit')}
          className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-2xl border px-3 py-2 text-xs sm:text-sm font-bold transition-colors ${
            subTab === 'audit'
              ? 'bg-sky-600 text-white border-sky-700'
              : 'bg-white text-slate-800 border-slate-200'
          }`}
        >
          <ClipboardEdit className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Jejak Audit ({auditLogs.length})</span>
        </button>
      </div>

      {loading && <p className="text-sm text-slate-500">Memuat data pelanggaran...</p>}

      {/* ===================================================================== */}
      {/* SUB-TAB 1: FORM TAMBAH PELANGGARAN (SATU KALI PENGISIAN UNTUK 1 SISWA) */}
      {/* ===================================================================== */}
      {subTab === 'tambah' && (
        <div className="space-y-4">
          {prefillReport && (
            <div className="rounded-3xl bg-amber-50 border border-amber-300 p-4 sm:p-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-amber-900 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                  <span>Memproses Aduan dari {prefillReport.reporterLabel}</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSourceReportId(undefined);
                    onClearPrefillReport();
                  }}
                  className="text-xs font-bold text-amber-900 underline"
                >
                  Lepas Referensi Aduan
                </button>
              </div>
              <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
                “{prefillReport.story}”
              </p>
              <p className="text-[11px] text-amber-800">
                Aduan ini belum menambah poin siapa pun. Silakan periksa kejadian lalu pilih{' '}
                <strong>satu siswa terlapor</strong> pada formulir di bawah.
              </p>
            </div>
          )}

          <form onSubmit={handleFormSubmit} className="card-3d rounded-3xl p-5 sm:p-6 space-y-5">
            <div className="space-y-1">
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                Formulir Catatan Pelanggaran Individual
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Satu kali pengisian khusus untuk <strong>satu siswa</strong>. Jika ada lebih dari
                satu siswa terlibat, isi formulir secara terpisah untuk masing-masing siswa.
              </p>
            </div>

            {/* 1. Pilih Satu Siswa dari Database 47 Siswa */}
            <div className="space-y-3 rounded-2xl bg-slate-50 border border-slate-200 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-slate-900">
                  1. Pilih Satu Siswa Terlapor (Database 47 Siswa)
                </span>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {formSelectableStudents.length} siswa tampil
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[0, 1, 2, 3, 4, 5, 6].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setFormGradeFilter(g)}
                    className={`min-h-[38px] px-3 rounded-xl text-xs font-bold border ${
                      formGradeFilter === g
                        ? 'bg-sky-600 text-white border-sky-700'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    {g === 0 ? 'Semua' : `Kls ${g}`}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={formSearch}
                  onChange={(e) => setFormSearch(e.target.value)}
                  placeholder="Cari nama siswa dari daftar resmi..."
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white pl-10 pr-4 text-sm"
                />
              </div>

              <div
                role="radiogroup"
                aria-label="Pilih satu siswa terlapor"
                className="max-h-56 overflow-y-auto space-y-1.5 pr-1"
              >
                {formSelectableStudents.length === 0 ? (
                  <p className="text-xs text-slate-500 py-3 text-center">
                    Nama siswa tidak ditemukan pada kelas ini.
                  </p>
                ) : (
                  formSelectableStudents.map((s) => {
                    const picked = selectedStudentId === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        role="radio"
                        aria-checked={picked}
                        onClick={() => {
                          setSelectedStudentId(s.id);
                          setFormError('');
                        }}
                        className={`w-full min-h-[46px] rounded-xl border px-3.5 py-2 text-left flex items-center justify-between gap-2 transition-colors ${
                          picked
                            ? 'bg-sky-50 border-sky-600 text-sky-950'
                            : 'bg-white border-slate-200 text-slate-800'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold truncate">{s.fullName}</p>
                          <p className="text-xs text-slate-500 font-mono tabular-nums">
                            Kelas {s.grade} · Absen {s.absentNumber}
                          </p>
                        </div>
                        {picked && <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0" />}
                      </button>
                    );
                  })
                )}
              </div>

              {/* 2. Kelas & Nomor Absen Terisi Otomatis */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="rounded-xl bg-white border border-slate-200 px-3.5 py-2.5">
                  <p className="text-[11px] font-semibold text-slate-500">2a. Kelas (Otomatis)</p>
                  <p className="text-sm font-extrabold text-slate-900 font-mono tabular-nums">
                    {selectedStudent ? `Kelas ${selectedStudent.grade}` : '-'}
                  </p>
                </div>
                <div className="rounded-xl bg-white border border-slate-200 px-3.5 py-2.5">
                  <p className="text-[11px] font-semibold text-slate-500">
                    2b. Nomor Absen (Otomatis)
                  </p>
                  <p className="text-sm font-extrabold text-slate-900 font-mono tabular-nums">
                    {selectedStudent ? `Absen ${selectedStudent.absentNumber}` : '-'}
                  </p>
                </div>
              </div>
            </div>

            {/* 3. Tanggal Kejadian & 4. Kategori */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="vio-date"
                  className="block text-sm font-bold text-slate-900 mb-1.5"
                >
                  3. Tanggal Kejadian
                </label>
                <input
                  id="vio-date"
                  type="date"
                  value={incidentDate}
                  onChange={(e) => setIncidentDate(e.target.value)}
                  className="w-full min-h-[48px] rounded-2xl border border-slate-300 px-3.5 text-sm bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="vio-category"
                  className="block text-sm font-bold text-slate-900 mb-1.5"
                >
                  4. Kategori Pelanggaran
                </label>
                <select
                  id="vio-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ViolationCategory)}
                  className="w-full min-h-[48px] rounded-2xl border border-slate-300 px-3.5 text-sm bg-white"
                >
                  {VIOLATION_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* 5. Tingkat Pelanggaran & 6. Poin Otomatis */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-slate-900">
                  5. Tingkat Pelanggaran &amp; 6. Poin Individual
                </span>
                <span className="text-xs font-extrabold text-sky-800 font-mono tabular-nums">
                  Poin terpilih: {LEVEL_POINTS_MAP[level]} poin
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {(['Ringan', 'Sedang', 'Berat'] as ViolationLevel[]).map((lvl) => {
                  const active = level === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setLevel(lvl)}
                      className={`min-h-[56px] rounded-2xl border-2 px-3 py-2 text-center transition-colors ${
                        active
                          ? lvl === 'Berat'
                            ? 'bg-rose-50 border-rose-600 text-rose-950'
                            : lvl === 'Sedang'
                              ? 'bg-amber-50 border-amber-600 text-amber-950'
                              : 'bg-sky-50 border-sky-600 text-sky-950'
                          : 'bg-white border-slate-200 text-slate-800'
                      }`}
                    >
                      <div className="text-sm font-extrabold">{lvl}</div>
                      <div className="text-xs font-mono tabular-nums text-slate-600">
                        {LEVEL_POINTS_MAP[lvl]} poin
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 7. Kronologi Kejadian */}
            <div>
              <label
                htmlFor="vio-chronology"
                className="block text-sm font-bold text-slate-900 mb-1.5"
              >
                7. Kronologi / Keterangan Kejadian
              </label>
              <textarea
                id="vio-chronology"
                rows={3}
                maxLength={1500}
                value={chronology}
                onChange={(e) => {
                  setChronology(e.target.value);
                  setFormError('');
                }}
                placeholder="Jelaskan peran dan perilaku siswa ini secara spesifik dan objektif..."
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
              />
            </div>

            {/* 8. Tindak Lanjut / Pembinaan */}
            <div>
              <label
                htmlFor="vio-followup"
                className="block text-sm font-bold text-slate-900 mb-1.5"
              >
                8. Tindak Lanjut / Pembinaan
              </label>
              <textarea
                id="vio-followup"
                rows={2}
                maxLength={1000}
                value={followUpAction}
                onChange={(e) => {
                  setFollowUpAction(e.target.value);
                  setFormError('');
                }}
                placeholder="Contoh: Konseling empati bersama wali kelas, meminta maaf, dan pemantauan 1 minggu."
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
              />
            </div>

            {/* 9. Status Pemeriksaan & 10. Guru Pencatat */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="vio-status"
                  className="block text-sm font-bold text-slate-900 mb-1.5"
                >
                  9. Status Pemeriksaan
                </label>
                <select
                  id="vio-status"
                  value={statusPemeriksaan}
                  onChange={(e) =>
                    setStatusPemeriksaan(e.target.value as ViolationVerificationStatus)
                  }
                  className="w-full min-h-[48px] rounded-2xl border border-slate-300 px-3.5 text-sm bg-white"
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-500 mt-1">
                  Poin hanya masuk ke rekap otomatis jika status{' '}
                  <strong>Terverifikasi</strong>.
                </p>
              </div>

              <div>
                <label
                  htmlFor="vio-recorder"
                  className="block text-sm font-bold text-slate-900 mb-1.5"
                >
                  10. Guru Pencatat
                </label>
                <input
                  id="vio-recorder"
                  type="text"
                  maxLength={80}
                  value={recordedBy}
                  onChange={(e) => setRecordedBy(e.target.value)}
                  placeholder="Nama guru pencatat..."
                  className="w-full min-h-[48px] rounded-2xl border border-slate-300 px-3.5 text-sm"
                />
              </div>
            </div>

            {/* Opsional: ID Kejadian untuk Menghubungkan Beberapa Siswa pada Kejadian Sama */}
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="vio-group-id"
                  className="text-xs sm:text-sm font-bold text-slate-800 flex items-center gap-1.5"
                >
                  <Link2 className="w-4 h-4 text-sky-700" aria-hidden="true" />
                  <span>ID Kejadian (Opsional — untuk menghubungkan catatan siswa lain)</span>
                </label>
                <button
                  type="button"
                  onClick={() => setIncidentGroupId(generateIncidentId(incidentDate))}
                  className="min-h-[36px] rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-slate-800"
                >
                  Buat ID Baru
                </button>
              </div>

              <input
                id="vio-group-id"
                type="text"
                maxLength={40}
                value={incidentGroupId}
                onChange={(e) => setIncidentGroupId(e.target.value)}
                placeholder="Kosongkan untuk otomatis, atau isi mis. KEJ-20261202-01"
                className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-mono"
              />

              {recentGroupIds.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-slate-500">Hubungkan ke kejadian terbaru:</span>
                  {recentGroupIds.map((gid) => (
                    <button
                      key={gid}
                      type="button"
                      onClick={() => setIncidentGroupId(gid)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border ${
                        incidentGroupId === gid
                          ? 'bg-sky-600 text-white border-sky-700'
                          : 'bg-white text-slate-700 border-slate-200'
                      }`}
                    >
                      {gid}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Pengaturan Ringkasan Netral untuk Informasi Orang Tua */}
            <div className="rounded-2xl bg-emerald-50/60 border border-emerald-200 p-4 space-y-3">
              <div className="space-y-0.5">
                <p className="text-xs sm:text-sm font-extrabold text-emerald-950">
                  Ringkasan Netral untuk Orang Tua (Opsional)
                </p>
                <p className="text-[11px] text-emerald-900 leading-relaxed">
                  Setiap catatan berstatus <strong>Terverifikasi</strong> otomatis dihitung dalam
                  poin anak di menu Informasi Orang Tua. Jangan pernah tulis nama korban, pelapor,
                  atau saksi di kolom ringkasan ini—kronologi internal guru tidak pernah dikirim ke
                  orang tua.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="vio-parent-summary"
                    className="block text-xs font-bold text-slate-800 mb-1"
                  >
                    Ringkasan Netral Kejadian untuk Orang Tua
                  </label>
                  <textarea
                    id="vio-parent-summary"
                    rows={2}
                    maxLength={800}
                    value={parentSummary}
                    onChange={(e) => {
                      setParentSummary(e.target.value);
                      setFormError('');
                    }}
                    placeholder="Kosongkan untuk ringkasan otomatis netral, atau isi ringkasan khusus tanpa menyebut nama siswa lain..."
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="vio-parent-handling"
                    className="block text-xs font-bold text-slate-800 mb-1"
                  >
                    Status Pembinaan (Orang Tua)
                  </label>
                  <select
                    id="vio-parent-handling"
                    value={parentHandlingStatus}
                    onChange={(e) =>
                      setParentHandlingStatus(e.target.value as ParentHandlingStatus)
                    }
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
                  >
                    <option value="Sedang ditangani">Sedang ditangani</option>
                    <option value="Selesai">Selesai</option>
                  </select>
                </div>
              </div>
            </div>

            {formError && (
              <p className="text-sm font-semibold text-rose-600" role="alert">
                {formError}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="btn-3d-primary min-h-[52px] rounded-2xl bg-sky-600 text-white font-extrabold text-sm px-4"
              >
                {submitting ? 'Menyimpan...' : 'SIMPAN CATATAN (1 SISWA)'}
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => void submitViolation(true)}
                className="min-h-[52px] inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-sky-600 bg-white text-sky-800 font-extrabold text-sm px-4"
              >
                <UserPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Simpan &amp; Catat Siswa Lain</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUB-TAB 2: REKAP OTOMATIS 47 SISWA & EKSPOR PDF / EXCEL              */}
      {/* ===================================================================== */}
      {subTab === 'rekap' && (
        <div className="space-y-4">
          {/* Toolbar Filter, Tanggal, Urutan, dan Ekspor */}
          <div className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-4 relative">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama siswa..."
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 pl-10 pr-3 text-sm"
                />
              </div>

              <div className="md:col-span-2">
                <select
                  aria-label="Filter kelas"
                  value={gradeFilter}
                  onChange={(e) => setGradeFilter(Number(e.target.value))}
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm bg-white"
                >
                  <option value={0}>Semua Kelas (1–6)</option>
                  {[1, 2, 3, 4, 5, 6].map((g) => (
                    <option key={g} value={g}>
                      Kelas {g}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <select
                  aria-label="Urutkan rekap"
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as RecapSortMode)}
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm bg-white"
                >
                  <option value="class-absent">Urut: Kelas &amp; Absen</option>
                  <option value="name-asc">Urut: Nama A–Z</option>
                  <option value="points-desc">Urut: Poin Tertinggi</option>
                  <option value="points-asc">Urut: Poin Terendah</option>
                </select>
              </div>

              <div className="md:col-span-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => exportRecapPdf(recapRows, exportMeta)}
                  className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold px-3"
                >
                  <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => void exportRecapExcel(recapRows, exportMeta)}
                  className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 text-white text-xs font-bold px-3"
                >
                  <FileSpreadsheet className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Excel</span>
                </button>
              </div>
            </div>

            {/* Filter Periode Tanggal */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label htmlFor="recap-from" className="block text-xs font-bold text-slate-600 mb-1">
                  Dari Tanggal
                </label>
                <input
                  id="recap-from"
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-slate-300 px-3 text-xs sm:text-sm"
                />
              </div>
              <div>
                <label htmlFor="recap-to" className="block text-xs font-bold text-slate-600 mb-1">
                  Sampai Tanggal
                </label>
                <input
                  id="recap-to"
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-slate-300 px-3 text-xs sm:text-sm"
                />
              </div>
              {(dateFrom || dateTo || searchQuery || gradeFilter !== 0) && (
                <button
                  type="button"
                  onClick={() => {
                    setDateFrom('');
                    setDateTo('');
                    setSearchQuery('');
                    setGradeFilter(0);
                  }}
                  className="min-h-[42px] rounded-xl border border-slate-300 bg-slate-50 px-3 text-xs font-bold text-slate-700"
                >
                  Reset Filter
                </button>
              )}
            </div>
          </div>

          {/* Tampilan Kartu Mobile (< md) */}
          <div className="md:hidden space-y-2.5">
            {recapRows.length === 0 ? (
              <p className="rounded-2xl bg-white border border-slate-200 p-6 text-center text-sm text-slate-500">
                Tidak ada siswa yang sesuai filter.
              </p>
            ) : (
              recapRows.map((row) => (
                <div
                  key={row.studentId}
                  className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-mono tabular-nums text-slate-500">
                        #{row.no} · Kelas {row.grade} · Absen {row.absentNumber}
                      </p>
                      <h3 className="text-sm font-extrabold text-slate-900">{row.fullName}</h3>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-base font-extrabold font-mono tabular-nums text-sky-700">
                        {row.totalPoints} poin
                      </p>
                      <p className="text-[11px] font-mono tabular-nums text-slate-500">
                        {row.verifiedCount} kejadian
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600">
                    Tindak lanjut: {row.followUpSummary}
                  </p>
                  <button
                    type="button"
                    onClick={() => openStudentHistory(row.studentId)}
                    className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold text-slate-800"
                  >
                    Buka Riwayat Siswa
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Tampilan Tabel Desktop (>= md) */}
          <div className="hidden md:block rounded-3xl bg-white border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-extrabold text-slate-600">
                    <th className="py-3.5 px-4 w-12">No</th>
                    <th className="py-3.5 px-4">Nama Lengkap</th>
                    <th className="py-3.5 px-3">Kelas</th>
                    <th className="py-3.5 px-3">Absen</th>
                    <th className="py-3.5 px-3 text-right">Kejadian Terverifikasi</th>
                    <th className="py-3.5 px-3 text-right">Total Poin</th>
                    <th className="py-3.5 px-4">Keterangan Tindak Lanjut</th>
                    <th className="py-3.5 px-4 text-right">Riwayat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {recapRows.map((row) => (
                    <tr key={row.studentId} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-mono tabular-nums text-slate-500">{row.no}</td>
                      <td className="py-3 px-4 font-bold text-slate-900">{row.fullName}</td>
                      <td className="py-3 px-3 font-mono tabular-nums text-slate-700">
                        Kelas {row.grade}
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums text-slate-700">
                        {row.absentNumber}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-800">
                        {row.verifiedCount}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums font-extrabold text-sky-700">
                        {row.totalPoints}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 max-w-xs truncate">
                        {row.followUpSummary}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => openStudentHistory(row.studentId)}
                          className="min-h-[36px] rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-slate-800"
                        >
                          Riwayat
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUB-TAB 3: RIWAYAT INDIVIDU SISWA & KOREKSI DENGAN JEJAK AUDIT         */}
      {/* ===================================================================== */}
      {subTab === 'riwayat' && (
        <div className="space-y-4">
          <div className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setSubTab('rekap')}
                className="inline-flex items-center gap-1.5 min-h-[40px] text-xs font-bold text-sky-700"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali ke Rekap 47 Siswa</span>
              </button>
            </div>

            <div>
              <label
                htmlFor="history-student-select"
                className="block text-sm font-bold text-slate-900 mb-1.5"
              >
                Pilih Siswa untuk Melihat Riwayat Individu
              </label>
              <select
                id="history-student-select"
                value={historyStudentId}
                onChange={(e) => {
                  setHistoryStudentId(e.target.value);
                  setEditingRecord(null);
                }}
                className="w-full min-h-[48px] rounded-2xl border border-slate-300 px-3.5 text-sm bg-white"
              >
                <option value="">-- Pilih dari 47 siswa --</option>
                {roster.map((s) => (
                  <option key={s.id} value={s.id}>
                    Kelas {s.grade} · Absen {s.absentNumber} — {s.fullName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {historyStudent && (
            <>
              {/* Identitas & Ringkasan Siswa Terpilih */}
              <div className="card-3d rounded-3xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-sky-700 font-mono tabular-nums">
                      Kelas {historyStudent.grade} · Nomor Absen {historyStudent.absentNumber}
                    </p>
                    <h2 className="text-xl font-extrabold text-slate-900">
                      {historyStudent.fullName}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        exportStudentHistoryPdf(
                          historyStudent,
                          historyStudentRecords,
                          exportMeta
                        )
                      }
                      className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold px-3.5"
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                      <span>PDF Siswa</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void exportStudentHistoryExcel(
                          historyStudent,
                          historyStudentRecords,
                          exportMeta
                        )
                      }
                      className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 text-white text-xs font-bold px-3.5"
                    >
                      <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
                      <span>Excel Siswa</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
                    <p className="text-xs font-semibold text-slate-500">
                      Kejadian Terverifikasi
                    </p>
                    <p className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 mt-1">
                      {historyVerifiedStats.count}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4">
                    <p className="text-xs font-semibold text-sky-800">Total Poin Pelanggaran</p>
                    <p className="text-2xl font-extrabold font-mono tabular-nums text-sky-700 mt-1">
                      {historyVerifiedStats.points}
                    </p>
                  </div>
                </div>
              </div>

              {/* Form Koreksi Catatan (Menghasilkan Jejak Audit, Tidak Menghapus Diam-Diam) */}
              {editingRecord && (
                <form
                  onSubmit={handleSaveEdit}
                  className="rounded-3xl bg-amber-50 border border-amber-300 p-5 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-extrabold text-amber-950">
                      Koreksi / Perbarui Catatan ({editingRecord.incidentDate})
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingRecord(null)}
                      className="text-xs font-bold text-amber-900"
                    >
                      Batal
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        Tanggal Kejadian
                      </label>
                      <input
                        type="date"
                        value={editDate}
                        onChange={(e) => setEditDate(e.target.value)}
                        className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        Status Pemeriksaan
                      </label>
                      <select
                        value={editStatus}
                        onChange={(e) =>
                          setEditStatus(e.target.value as ViolationVerificationStatus)
                        }
                        className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        Kategori Pelanggaran
                      </label>
                      <select
                        value={editCategory}
                        onChange={(e) => setEditCategory(e.target.value as ViolationCategory)}
                        className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
                      >
                        {VIOLATION_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        Tingkat Pelanggaran (Poin)
                      </label>
                      <select
                        value={editLevel}
                        onChange={(e) => setEditLevel(e.target.value as ViolationLevel)}
                        className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
                      >
                        <option value="Ringan">Ringan (1 poin)</option>
                        <option value="Sedang">Sedang (2 poin)</option>
                        <option value="Berat">Berat (3 poin)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Kronologi Kejadian
                    </label>
                    <textarea
                      rows={2}
                      value={editChronology}
                      onChange={(e) => setEditChronology(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Tindak Lanjut / Pembinaan
                    </label>
                    <textarea
                      rows={2}
                      value={editFollowUp}
                      onChange={(e) => setEditFollowUp(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        Guru Pencatat
                      </label>
                      <input
                        type="text"
                        value={editRecordedBy}
                        onChange={(e) => setEditRecordedBy(e.target.value)}
                        className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        ID Kejadian
                      </label>
                      <input
                        type="text"
                        value={editGroupId}
                        onChange={(e) => setEditGroupId(e.target.value)}
                        className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-mono"
                      />
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white border border-amber-200 p-3.5 space-y-3">
                    <p className="text-xs font-extrabold text-slate-900">
                      Ringkasan Netral untuk Orang Tua (Tanpa Nama Siswa Lain)
                    </p>
                    <textarea
                      rows={2}
                      value={editParentSummary}
                      onChange={(e) => setEditParentSummary(e.target.value)}
                      placeholder="Kosongkan untuk ringkasan otomatis netral, atau isi ringkasan khusus untuk orang tua..."
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                    <select
                      aria-label="Status pembinaan orang tua"
                      value={editParentHandlingStatus}
                      onChange={(e) =>
                        setEditParentHandlingStatus(e.target.value as ParentHandlingStatus)
                      }
                      className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
                    >
                      <option value="Sedang ditangani">Sedang ditangani</option>
                      <option value="Selesai">Selesai</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-amber-950 mb-1">
                      Alasan Koreksi (Wajib untuk Jejak Audit)
                    </label>
                    <input
                      type="text"
                      value={auditReason}
                      onChange={(e) => {
                        setAuditReason(e.target.value);
                        setEditError('');
                      }}
                      placeholder="Contoh: Hasil pemeriksaan saksi mengonfirmasi kejadian ringan"
                      className="w-full min-h-[44px] rounded-xl border border-amber-400 bg-white px-3 text-sm"
                    />
                  </div>

                  {editError && (
                    <p className="text-xs font-bold text-rose-700" role="alert">
                      {editError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="btn-3d-primary min-h-[46px] rounded-xl bg-sky-600 text-white font-bold px-5 text-sm"
                  >
                    {savingEdit ? 'Menyimpan...' : 'Simpan Koreksi & Catat Audit'}
                  </button>
                </form>
              )}

              {/* Daftar Rincian Kejadian Siswa */}
              {historyStudentRecords.length === 0 ? (
                <div className="rounded-2xl bg-white border border-slate-200 p-6 text-sm text-slate-500 text-center">
                  Belum ada catatan pelanggaran untuk {historyStudent.fullName}.
                </div>
              ) : (
                <div className="space-y-3">
                  {historyStudentRecords.map((rec) => {
                    const recordAudits = auditLogs.filter((a) => a.violationId === rec.id);
                    const isVerified = rec.statusPemeriksaan === 'Terverifikasi';
                    return (
                      <div
                        key={rec.id}
                        className="rounded-3xl bg-white border border-slate-200 p-5 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                          <span className="text-slate-900">
                            {rec.category} · Tingkat {rec.level} (
                            <span className="font-mono tabular-nums">
                              {isVerified ? `${rec.points} poin dihitung` : `${rec.points} poin belum terverifikasi`}
                            </span>
                            )
                          </span>
                          <span
                            className={
                              isVerified
                                ? 'text-emerald-700'
                                : rec.statusPemeriksaan === 'Dibatalkan / Tidak Terbukti'
                                  ? 'text-slate-500'
                                  : 'text-amber-700'
                            }
                          >
                            {rec.statusPemeriksaan}
                          </span>
                        </div>

                        <div className="text-xs text-slate-500 flex flex-wrap gap-2 font-mono tabular-nums">
                          <span>Kejadian: {rec.incidentDate}</span>
                          <span>·</span>
                          <span>ID: {rec.incidentGroupId}</span>
                          <span>·</span>
                          <span>Dicatat: {new Date(rec.createdAt).toLocaleDateString('id-ID')}</span>
                        </div>

                        <p className="text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-2xl p-3.5 leading-relaxed">
                          {rec.chronology}
                        </p>

                        <div className="text-xs sm:text-sm text-slate-700 space-y-1">
                          <p>
                            <strong>Tindak lanjut:</strong> {rec.followUpAction}
                          </p>
                          <p>
                            <strong>Guru pencatat:</strong> {rec.recordedBy}
                          </p>
                          <p className="text-xs">
                            <strong>Tampilan Informasi Orang Tua:</strong>{' '}
                            {isVerified ? (
                              <span className="text-emerald-700 font-bold">
                                Tampil di akun siswa ini ({rec.parentHandlingStatus || 'Sedang ditangani'})
                              </span>
                            ) : (
                              <span className="text-slate-500">
                                Belum tampil (menunggu status Terverifikasi)
                              </span>
                            )}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <span className="text-[11px] text-slate-400 font-mono tabular-nums">
                            {recordAudits.length} entri jejak audit
                          </span>
                          <button
                            type="button"
                            onClick={() => startEditRecord(rec)}
                            className="min-h-[40px] rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-bold text-slate-800"
                          >
                            Koreksi / Verifikasi Catatan
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUB-TAB 4: JEJAK AUDIT PERUBAHAN CATATAN                              */}
      {/* ===================================================================== */}
      {subTab === 'audit' && (
        <div className="rounded-3xl bg-white border border-slate-200 overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-200">
            <h2 className="text-base font-extrabold text-slate-900">
              Jejak Audit Perubahan Catatan ({auditLogs.length})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Setiap pencatatan baru dan koreksi tercatat permanen tanpa penghapusan data lama.
            </p>
          </div>
          {auditLogs.length === 0 ? (
            <p className="p-6 text-sm text-slate-500 text-center">
              Belum ada aktivitas pencatatan atau koreksi pelanggaran.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {auditLogs.map((log) => (
                <div key={log.id} className="p-4 sm:p-5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-slate-900">
                      {log.action === 'CREATE' ? 'Pencatatan Baru' : 'Koreksi Catatan'} ·{' '}
                      {log.studentName}
                    </span>
                    <span className="font-mono tabular-nums text-slate-500">
                      {new Date(log.createdAt).toLocaleString('id-ID')} · oleh {log.actorUsername}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700">
                    <strong>Keterangan:</strong> {log.reason}
                  </p>
                  <div className="space-y-1 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3">
                    {log.changes.map((c, i) => (
                      <p key={i}>
                        <strong>{c.field}:</strong> {c.before} → <strong>{c.after}</strong>
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
