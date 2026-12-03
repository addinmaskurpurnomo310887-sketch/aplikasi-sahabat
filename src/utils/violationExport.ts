import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import writeXlsxFile, { type Row, type SheetData } from 'write-excel-file/browser';
import type { GradeLevel, ViolationRecord } from '../types';

export interface RecapRowData {
  no: number;
  studentId: string;
  fullName: string;
  grade: GradeLevel;
  absentNumber: number;
  verifiedCount: number;
  totalPoints: number;
  followUpSummary: string;
}

export interface ExportMeta {
  schoolName: string;
  filterLabel: string;
  periodLabel: string;
}

function sanitizeCellText(value: string): string {
  const trimmed = value.trim();
  if (/^[=+\-@\t\r]/.test(trimmed)) {
    return `'${trimmed}`;
  }
  return trimmed;
}

function buildDateStamp(): string {
  return new Date().toISOString().slice(0, 10);
}

export function exportRecapPdf(rows: RecapRowData[], meta: ExportMeta): void {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

  doc.setFontSize(14);
  doc.text('LAPORAN REKAP CATATAN PELANGGARAN SISWA - SAHABAT', 14, 16);

  doc.setFontSize(10);
  doc.text(`Sekolah: ${meta.schoolName}`, 14, 23);
  doc.text(`Cakupan: ${meta.filterLabel}   |   Periode: ${meta.periodLabel}`, 14, 29);
  doc.text(`Tanggal Cetak: ${new Date().toLocaleDateString('id-ID')}`, 14, 35);

  autoTable(doc, {
    startY: 41,
    head: [
      [
        'No',
        'Nama Lengkap',
        'Kelas',
        'No. Absen',
        'Kejadian Terverifikasi',
        'Total Poin',
        'Keterangan Tindak Lanjut',
      ],
    ],
    body: rows.map((r) => [
      String(r.no),
      r.fullName,
      `Kelas ${r.grade}`,
      String(r.absentNumber),
      String(r.verifiedCount),
      String(r.totalPoints),
      r.followUpSummary,
    ]),
    styles: { fontSize: 8.5, cellPadding: 2.5 },
    headStyles: { fillColor: [2, 132, 199], textColor: 255 },
    columnStyles: {
      0: { halign: 'center', cellWidth: 12 },
      2: { halign: 'center', cellWidth: 22 },
      3: { halign: 'center', cellWidth: 22 },
      4: { halign: 'center', cellWidth: 32 },
      5: { halign: 'center', cellWidth: 24 },
    },
  });

  doc.save(`rekap-pelanggaran-sahabat-${buildDateStamp()}.pdf`);
}

export async function exportRecapExcel(rows: RecapRowData[], meta: ExportMeta): Promise<void> {
  const headerInfo: Row[] = [
    [{ value: 'LAPORAN REKAP CATATAN PELANGGARAN SISWA - SAHABAT', fontWeight: 'bold' }],
    [{ value: `Sekolah: ${sanitizeCellText(meta.schoolName)}` }],
    [{ value: `Cakupan: ${sanitizeCellText(meta.filterLabel)} | Periode: ${sanitizeCellText(meta.periodLabel)}` }],
    [],
    [
      { value: 'No', fontWeight: 'bold' },
      { value: 'Nama Lengkap', fontWeight: 'bold' },
      { value: 'Kelas', fontWeight: 'bold' },
      { value: 'Nomor Absen', fontWeight: 'bold' },
      { value: 'Jumlah Kejadian Terverifikasi', fontWeight: 'bold' },
      { value: 'Total Poin Pelanggaran', fontWeight: 'bold' },
      { value: 'Keterangan Tindak Lanjut', fontWeight: 'bold' },
    ],
  ];

  const dataRows: Row[] = rows.map((r) => [
    { type: Number, value: r.no },
    { type: String, value: sanitizeCellText(r.fullName) },
    { type: String, value: `Kelas ${r.grade}` },
    { type: Number, value: r.absentNumber },
    { type: Number, value: r.verifiedCount },
    { type: Number, value: r.totalPoints },
    { type: String, value: sanitizeCellText(r.followUpSummary) },
  ]);

  const sheetData: SheetData = [...headerInfo, ...dataRows];
  await writeXlsxFile(sheetData, {
    sheet: 'Rekap Pelanggaran',
    columns: [
      { width: 6 },
      { width: 32 },
      { width: 12 },
      { width: 14 },
      { width: 26 },
      { width: 22 },
      { width: 45 },
    ],
  }).toFile(`rekap-pelanggaran-sahabat-${buildDateStamp()}.xlsx`);
}

export function exportStudentHistoryPdf(
  student: { fullName: string; grade: GradeLevel; absentNumber: number },
  records: ViolationRecord[],
  meta: ExportMeta
): void {
  const verified = records.filter((r) => r.statusPemeriksaan === 'Terverifikasi');
  const totalPoints = verified.reduce((acc, r) => acc + r.points, 0);

  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  doc.setFontSize(14);
  doc.text('RIWAYAT PELANGGARAN & PEMBINAAN INDIVIDU - SAHABAT', 14, 16);

  doc.setFontSize(10);
  doc.text(`Sekolah: ${meta.schoolName}`, 14, 23);
  doc.text(
    `Siswa: ${student.fullName} | Kelas ${student.grade} | Absen ${student.absentNumber}`,
    14,
    29
  );
  doc.text(
    `Kejadian Terverifikasi: ${verified.length}   |   Total Poin: ${totalPoints}   |   Periode: ${meta.periodLabel}`,
    14,
    35
  );

  autoTable(doc, {
    startY: 41,
    head: [
      [
        'Tanggal',
        'ID Kejadian',
        'Kategori',
        'Tingkat',
        'Poin',
        'Status',
        'Kronologi',
        'Tindak Lanjut',
        'Guru Pencatat',
      ],
    ],
    body:
      records.length === 0
        ? [['-', '-', '-', '-', '0', '-', 'Belum ada catatan pelanggaran.', '-', '-']]
        : records.map((r) => [
            r.incidentDate,
            r.incidentGroupId,
            r.category,
            r.level,
            r.statusPemeriksaan === 'Terverifikasi' ? `${r.points} poin` : `(${r.points}) belum dihitung`,
            r.statusPemeriksaan,
            r.chronology,
            r.followUpAction,
            r.recordedBy,
          ]),
    styles: { fontSize: 8, cellPadding: 2.2 },
    headStyles: { fillColor: [2, 132, 199], textColor: 255 },
  });

  const slug = student.fullName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  doc.save(`riwayat-${slug}-${buildDateStamp()}.pdf`);
}

export async function exportStudentHistoryExcel(
  student: { fullName: string; grade: GradeLevel; absentNumber: number },
  records: ViolationRecord[],
  meta: ExportMeta
): Promise<void> {
  const verified = records.filter((r) => r.statusPemeriksaan === 'Terverifikasi');
  const totalPoints = verified.reduce((acc, r) => acc + r.points, 0);

  const headerRows: Row[] = [
    [{ value: 'RIWAYAT PELANGGARAN & PEMBINAAN INDIVIDU - SAHABAT', fontWeight: 'bold' }],
    [{ value: `Sekolah: ${sanitizeCellText(meta.schoolName)}` }],
    [{ value: `Nama Siswa: ${sanitizeCellText(student.fullName)} | Kelas ${student.grade} | Absen ${student.absentNumber}` }],
    [{ value: `Jumlah Kejadian Terverifikasi: ${verified.length} | Total Poin: ${totalPoints} | Periode: ${sanitizeCellText(meta.periodLabel)}` }],
    [],
    [
      { value: 'Tanggal Kejadian', fontWeight: 'bold' },
      { value: 'ID Kejadian', fontWeight: 'bold' },
      { value: 'Kategori', fontWeight: 'bold' },
      { value: 'Tingkat', fontWeight: 'bold' },
      { value: 'Poin Dihitung', fontWeight: 'bold' },
      { value: 'Status Pemeriksaan', fontWeight: 'bold' },
      { value: 'Kronologi', fontWeight: 'bold' },
      { value: 'Tindak Lanjut / Pembinaan', fontWeight: 'bold' },
      { value: 'Guru Pencatat', fontWeight: 'bold' },
    ],
  ];

  const dataRows: Row[] = records.map((r) => [
    { type: String, value: r.incidentDate },
    { type: String, value: sanitizeCellText(r.incidentGroupId) },
    { type: String, value: sanitizeCellText(r.category) },
    { type: String, value: r.level },
    { type: Number, value: r.statusPemeriksaan === 'Terverifikasi' ? r.points : 0 },
    { type: String, value: r.statusPemeriksaan },
    { type: String, value: sanitizeCellText(r.chronology) },
    { type: String, value: sanitizeCellText(r.followUpAction) },
    { type: String, value: sanitizeCellText(r.recordedBy) },
  ]);

  const slug = student.fullName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const sheetData: SheetData = [...headerRows, ...dataRows];
  await writeXlsxFile(sheetData, {
    sheet: 'Riwayat Siswa',
    columns: [
      { width: 15 },
      { width: 18 },
      { width: 26 },
      { width: 12 },
      { width: 14 },
      { width: 24 },
      { width: 42 },
      { width: 38 },
      { width: 22 },
    ],
  }).toFile(`riwayat-${slug}-${buildDateStamp()}.xlsx`);
}
