export type GradeLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type GradeBand = '1-3' | '4-6';

export interface StudentAccount {
  id: string;
  fullName: string;
  grade: GradeLevel;
  absentNumber: number;
  completedChapters: string[];
  quizResults: QuizAttemptSummary[];
  pledgeSigned: boolean;
  lastActiveAt: string;
}

export interface QuizAttemptSummary {
  id: string;
  quizTypeId: QuizCategoryId;
  quizTitle: string;
  correctCount: number;
  totalQuestions: number;
  completedAt: string;
}

export interface ChapterTierContent {
  summary: string;
  paragraphs: string[];
  storyTitle: string;
  storyText: string;
  keyMessage: string;
  understandingQuestion: string;
  understandingOptions: string[];
  understandingAnswerIndex: number;
  understandingFeedback: string;
}

export interface ChapterModule {
  id: string;
  order: number;
  title: string;
  shortTitle: string;
  illustrationKey: 'heroSchool' | 'mascotRobot' | 'rakaBima' | 'sintaDoni' | 'buGuru' | 'celebration';
  isActive: boolean;
  lowerGrade: ChapterTierContent; // Kelas 1-3
  upperGrade: ChapterTierContent; // Kelas 4-6
}

export type QuizCategoryId =
  | 'tebak-jenis'
  | 'bercanda-menyakiti'
  | 'benar-salah'
  | 'tindakan-tepat'
  | 'cerita-solusi'
  | 'tantangan-sahabat';

export interface QuizQuestion {
  id: string;
  quizTypeId: QuizCategoryId;
  gradeBand: GradeBand | 'all';
  prompt: string;
  illustrationKey?: 'heroSchool' | 'mascotRobot' | 'rakaBima' | 'sintaDoni' | 'buGuru' | 'celebration';
  options: string[];
  correctIndex: number;
  friendlyExplanation: string;
}

export type ReportWho = 'Saya sendiri' | 'Teman saya' | 'Saya melihat kejadian';
export type ReportWhat =
  | 'Diejek atau dihina'
  | 'Dipukul atau didorong'
  | 'Dikucilkan'
  | 'Diancam'
  | 'Diganggu melalui internet'
  | 'Lainnya';
export type ReportWhen = 'Hari ini' | 'Kemarin' | 'Sudah beberapa kali' | 'Tidak ingat';
export type ReportWhere =
  | 'Di kelas'
  | 'Di halaman sekolah'
  | 'Di kantin'
  | 'Di toilet'
  | 'Saat perjalanan'
  | 'Di internet'
  | 'Lainnya';
export type ReportStatus = 'Baru' | 'Sedang Ditangani' | 'Selesai';

export interface HelpReport {
  id: string;
  studentId?: string;
  reporterLabel: string; // e.g., "Siswa Kelas 4" or student name if signed in
  reporterGrade?: GradeLevel;
  whoNeedsHelp: ReportWho;
  whatHappened: ReportWhat;
  story: string;
  whenHappened: ReportWhen;
  whereHappened: ReportWhere;
  feelsUnsafeNow: boolean;
  status: ReportStatus;
  followUpNote: string; // Teacher-only confidential note
  createdAt: string;
  updatedAt: string;
}

export interface AppSettings {
  schoolName: string;
  teacherAnnouncement: string;
  schoolContactPhone?: string;
  schoolContactEmail?: string;
  consultationHours?: string;
}

export type ViolationCategory =
  | 'Verbal (Mengejek / Menghina)'
  | 'Fisik (Memukul / Mendorong)'
  | 'Sosial (Mengucilkan / Mengabaikan)'
  | 'Ancaman / Intimidasi'
  | 'Siber / Internet'
  | 'Lainnya';

export type ViolationLevel = 'Ringan' | 'Sedang' | 'Berat';

export type ViolationVerificationStatus =
  | 'Menunggu Pemeriksaan'
  | 'Dalam Pemeriksaan'
  | 'Terverifikasi'
  | 'Dibatalkan / Tidak Terbukti';

export type ParentHandlingStatus = 'Sedang ditangani' | 'Selesai';

export interface ViolationAuditChange {
  field: string;
  before: string;
  after: string;
}

export interface ViolationAuditEntry {
  id: string;
  violationId: string;
  studentId: string;
  studentName: string;
  action: 'CREATE' | 'UPDATE';
  actorUsername: string;
  reason: string;
  changes: ViolationAuditChange[];
  createdAt: string;
}

export interface ViolationRecord {
  id: string;
  incidentGroupId: string;
  sourceReportId?: string;
  studentId: string;
  studentName: string;
  grade: GradeLevel;
  absentNumber: number;
  incidentDate: string; // YYYY-MM-DD
  category: ViolationCategory;
  level: ViolationLevel;
  points: 1 | 2 | 3;
  chronology: string;
  followUpAction: string;
  statusPemeriksaan: ViolationVerificationStatus;
  recordedBy: string;
  createdByUsername: string;
  parentApproved: boolean;
  parentSummary: string;
  parentHandlingStatus: ParentHandlingStatus;
  createdAt: string;
  updatedAt: string;
}

export type ParentVerificationMethod = 'kode-akses' | 'otp-kontak';

export interface ParentAccount {
  id: string;
  fullName: string;
  contactIdentifier: string; // Registered phone or email used as login ID
  contactType: 'phone' | 'email';
  studentIds: string[];
  verificationMethod: ParentVerificationMethod;
  accessCodeSalt: string;
  accessCodeHash: string;
  isActive: boolean;
  createdByUsername: string;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
}

export type ParentAccountTeacherSummary = Omit<
  ParentAccount,
  'accessCodeSalt' | 'accessCodeHash'
>;

export interface ParentAccessLog {
  id: string;
  action:
    | 'PARENT_LOGIN_SUCCESS'
    | 'PARENT_LOGIN_FAILED'
    | 'PARENT_VIEW_CHILD'
    | 'PARENT_CHANGE_CODE'
    | 'TEACHER_CREATE_PARENT'
    | 'TEACHER_UPDATE_PARENT';
  actorLabel: string;
  targetLabel: string;
  details: string;
  createdAt: string;
}

export interface ParentChildIncidentDTO {
  id: string;
  incidentDate: string;
  category: ViolationCategory;
  level: ViolationLevel;
  points: 1 | 2 | 3;
  summary: string;
  followUpAction: string;
  handlingStatus: ParentHandlingStatus;
}

export interface ParentChildReportDTO {
  studentId: string;
  fullName: string;
  grade: GradeLevel;
  absentNumber: number;
  verifiedIncidentCount: number;
  totalPoints: number;
  incidents: ParentChildIncidentDTO[];
}


