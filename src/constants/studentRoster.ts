import type { GradeLevel } from '../types.ts';

export interface RosterStudent {
  id: string;
  fullName: string;
  grade: GradeLevel;
  absentNumber: number;
}

const RAW_ROSTER: { fullName: string; grade: GradeLevel }[] = [
  // Kelas 1 (9 siswa)
  { fullName: 'ADZRIEL RAFFIQ SYAHPUTRA', grade: 1 },
  { fullName: 'Alvino Ilham Ramadhan', grade: 1 },
  { fullName: 'APRIL BARI SANJAYA', grade: 1 },
  { fullName: 'HAFSOH MAWAR', grade: 1 },
  { fullName: 'JATI ADITYA IRSA', grade: 1 },
  { fullName: 'MUHAMMAD RAMADHAN', grade: 1 },
  { fullName: 'NAUFAL HAFIDZ ASSEGAF', grade: 1 },
  { fullName: 'RASYA MUHAMMAD ATHAYA', grade: 1 },
  { fullName: 'ROMEESA MAULIDA NUGROHO', grade: 1 },

  // Kelas 2 (6 siswa)
  { fullName: 'Aqila Violita Anastasya', grade: 2 },
  { fullName: 'Arfan Hashif', grade: 2 },
  { fullName: 'Azka Maulana Fahdil', grade: 2 },
  { fullName: 'Rafael Dannis Wara', grade: 2 },
  { fullName: 'Sean Yashwant', grade: 2 },
  { fullName: 'Zhafran Alby Luthfy Fachry', grade: 2 },

  // Kelas 3 (9 siswa)
  { fullName: 'Agris Ginendra Setya Ardana', grade: 3 },
  { fullName: 'Aurel Chalista Shinta Bella', grade: 3 },
  { fullName: 'Bayu Prasetya Nugraha', grade: 3 },
  { fullName: 'Fathimatuz Zahro', grade: 3 },
  { fullName: 'Muhammad Aqil Kharim', grade: 3 },
  { fullName: 'Qayla Mafaza Izatimahdea', grade: 3 },
  { fullName: 'Salsabila Ayu Candrasmurti', grade: 3 },
  { fullName: 'Tabitha Adeeva Marwan', grade: 3 },
  { fullName: 'Zahira Izzatul Ulya', grade: 3 },

  // Kelas 4 (6 siswa)
  { fullName: 'Alika Nayla Wahyu Putri', grade: 4 },
  { fullName: 'Arisca Nova Pridayanti', grade: 4 },
  { fullName: 'Doni Nugroho', grade: 4 },
  { fullName: 'Muhammad Arjuna Rajendra', grade: 4 },
  { fullName: 'Rafa Bandung Prakoso', grade: 4 },
  { fullName: 'Serlin Nafisa Hidayat', grade: 4 },

  // Kelas 5 (11 siswa - urutan absen resmi)
  { fullName: "Rif'at Dzikri Dzaky Alvaro", grade: 5 },
  { fullName: 'Ahmad Faris Maulana', grade: 5 },
  { fullName: 'Farhan Afrila Inzaghi', grade: 5 },
  { fullName: 'Fathona Amalia Wardani', grade: 5 },
  { fullName: 'Galung Alviano', grade: 5 },
  { fullName: 'Gilang Bastian Pradipta', grade: 5 },
  { fullName: 'Hafiza Miftakhul Jannah', grade: 5 },
  { fullName: 'Narendra Baim Arsyabian', grade: 5 },
  { fullName: 'Raffa Aska Ramadhan', grade: 5 },
  { fullName: 'Widhi Retno Hapsari', grade: 5 },
  { fullName: 'Revan Aditya Pratama', grade: 5 },

  // Kelas 6 (6 siswa)
  { fullName: 'Arimbi Alleira Islamadina', grade: 6 },
  { fullName: 'Chandra Tristan Yogawan', grade: 6 },
  { fullName: 'Chiko Affan Pratama', grade: 6 },
  { fullName: 'Raihanatul Jannah', grade: 6 },
  { fullName: 'Reysha Kiki Oktaviani', grade: 6 },
  { fullName: 'Tri Wahyu Saputra', grade: 6 },
];

const gradeCounters: Record<GradeLevel, number> = {
  1: 0,
  2: 0,
  3: 0,
  4: 0,
  5: 0,
  6: 0,
};

export const OFFICIAL_STUDENT_ROSTER: RosterStudent[] = RAW_ROSTER.map((entry) => {
  gradeCounters[entry.grade] += 1;
  const absentNumber = gradeCounters[entry.grade];
  return {
    id: `stu-k${entry.grade}-${String(absentNumber).padStart(2, '0')}`,
    fullName: entry.fullName,
    grade: entry.grade,
    absentNumber,
  };
});
