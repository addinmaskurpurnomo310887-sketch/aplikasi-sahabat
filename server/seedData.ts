import type {
  AppSettings,
  ChapterModule,
  HelpReport,
  QuizQuestion,
  StudentAccount,
} from '../src/types.ts';
import { OFFICIAL_STUDENT_ROSTER } from '../src/constants/studentRoster.ts';

export const DEFAULT_SETTINGS: AppSettings = {
  schoolName: 'SDN Paluhombo 02',
  teacherAnnouncement:
    'Ayo belajar saling menghargai dan berani melindungi teman di sekolah kita.',
};

export const INITIAL_MODULES: ChapterModule[] = [
  {
    id: 'bab-1',
    order: 1,
    title: '1. Apa Itu Bullying?',
    shortTitle: 'Apa Itu Bullying?',
    illustrationKey: 'rakaBima',
    isActive: true,
    lowerGrade: {
      summary: 'Mengenal arti perundungan dan bedanya dengan pertengkaran biasa.',
      paragraphs: [
        'Bullying adalah perbuatan menyakiti teman dengan sengaja.',
        'Perbuatan ini sering terjadi berulang kali oleh anak yang merasa lebih kuat.',
        'Kalau teman bertengkar sekali lalu berbaikan, itu beda dengan bullying.',
        'Walau baru terjadi satu kali, memukul atau mengejek tetap salah dan harus ditangani guru.',
      ],
      storyTitle: 'Cerita Raka',
      storyText:
        'Setiap istirahat, Raka diejek terus oleh kakak kelas. Raka jadi sedih. Bima datang menemani Raka dan mengajak Raka melapor ke Bu Guru.',
      keyMessage: 'Menyakiti teman itu salah. Satu kali kekerasan pun tetap harus ditangani.',
      understandingQuestion: 'Manakah yang termasuk bullying?',
      understandingOptions: [
        'Mengejek teman terus-menerus sampai ia sedih',
        'Tidak sengaja menyenggol teman lalu langsung minta maaf',
      ],
      understandingAnswerIndex: 0,
      understandingFeedback:
        'Benar! Mengejek dengan sengaja dan berulang membuat teman sedih termasuk bullying.',
    },
    upperGrade: {
      summary: 'Memahami definisi bullying, ketidakseimbangan kekuatan, dan penanganan kekerasan.',
      paragraphs: [
        'Bullying adalah perilaku agresif yang disengaja untuk menyakiti orang lain. Umumnya perilaku ini terjadi berulang atau berpotensi berulang, disertai ketidakseimbangan kekuatan fisik, jumlah, atau status.',
        'Berbeda dengan konflik biasa di mana dua pihak setara berselisih lalu dapat berdamai, dalam bullying satu pihak terus merendahkan pihak yang lebih lemah.',
        'Penting diingat: satu kejadian kekerasan tetap harus segera ditangani oleh guru dan orang dewasa meskipun belum terjadi berulang kali.',
      ],
      storyTitle: 'Kasus di Koridor Kelas',
      storyText:
        'Setiap jam istirahat, Raka dipanggil dengan julukan yang merendahkan oleh tiga siswa sekaligus. Raka merasa tidak berdaya untuk membela diri karena kalah jumlah.',
      keyMessage:
        'Bullying melibatkan kesengajaan, pengulangan, dan ketimpangan kekuatan—tetapi satu tindak kekerasan saja tetap wajib dihentikan.',
      understandingQuestion: 'Mengapa satu kejadian mendorong atau memukul teman tetap harus ditangani?',
      understandingOptions: [
        'Karena setiap kekerasan membahayakan keselamatan dan melukai teman',
        'Karena kekerasan boleh dibiarkan asal hanya sekali',
      ],
      understandingAnswerIndex: 0,
      understandingFeedback:
        'Tepat sekali! Keselamatan siswa selalu utama, sehingga satu kejadian kekerasan tetap perlu ditangani.',
    },
  },
  {
    id: 'bab-2',
    order: 2,
    title: '2. Jenis-Jenis Bullying',
    shortTitle: 'Jenis Bullying',
    illustrationKey: 'sintaDoni',
    isActive: true,
    lowerGrade: {
      summary: 'Mengenal 4 cara bullying: fisik, kata-kata, menjauhi teman, dan lewat HP.',
      paragraphs: [
        'Bullying fisik: memukul, menendang, mendorong, atau merusak barang teman.',
        'Bullying verbal: mengejek, menghina, mengancam, atau memberi julukan buruk.',
        'Bullying sosial: mengucilkan atau mengajak teman lain menjauhi seseorang.',
        'Cyberbullying: menyakiti lewat pesan, komentar, atau gambar di HP dan internet.',
      ],
      storyTitle: 'Kotak Pensil Sinta',
      storyText:
        'Sinta melihat tas temannya disembunyikan dan ada anak yang menyuruh teman lain tidak bermain dengannya. Sinta segera menolong dan menegur dengan sopan.',
      keyMessage: 'Menyakiti lewat tangan, mulut, sikap menjauhi, maupun HP semuanya tidak baik.',
      understandingQuestion: 'Mendorong teman hingga jatuh termasuk bullying jenis apa?',
      understandingOptions: ['Bullying fisik', 'Bullying lewat internet'],
      understandingAnswerIndex: 0,
      understandingFeedback:
        'Betul! Memukul, menendang, atau mendorong tubuh teman adalah bullying fisik.',
    },
    upperGrade: {
      summary: 'Mengelompokkan bullying fisik, verbal, sosial, dan cyberbullying di sekitar kita.',
      paragraphs: [
        '1. Bullying fisik meliputi memukul, menendang, mendorong, menjegal, atau merusak barang milik teman.',
        '2. Bullying verbal berupa ucapan kasar, mengejek, menghina, mengancam, atau memberi julukan yang menyakitkan.',
        '3. Bullying sosial bertujuan merusak pertemanan dengan cara mengucilkan, mempermalukan di depan umum, atau menghasut orang lain menjauhi teman.',
        '4. Cyberbullying adalah perundungan melalui media digital seperti pesan chat, komentar media sosial, atau menyebarkan gambar yang mempermalukan.',
      ],
      storyTitle: 'Pesan di Grup Kelas',
      storyText:
        'Di grup chat kelas, ada siswa yang mengirim stiker ejekan dan mengajak teman-teman lain mengeluarkan Doni dari grup belajar.',
      keyMessage:
        'Keempat jenis bullying sama-sama melukai perasaan dan merusak suasana sekolah yang aman.',
      understandingQuestion:
        'Menghasut teman sekelas agar tidak mau berteman dengan satu siswa termasuk jenis...',
      understandingOptions: ['Bullying sosial', 'Bullying fisik'],
      understandingAnswerIndex: 0,
      understandingFeedback:
        'Benar! Mengucilkan dan merusak hubungan pertemanan adalah bullying sosial.',
    },
  },
  {
    id: 'bab-3',
    order: 3,
    title: '3. Bercanda atau Menyakiti?',
    shortTitle: 'Bercanda vs Menyakiti',
    illustrationKey: 'heroSchool',
    isActive: true,
    lowerGrade: {
      summary: 'Tahu bedanya bercanda yang lucu dan ucapan yang bikin teman sedih.',
      paragraphs: [
        'Bercanda yang baik membuat semua teman ikut tertawa senang.',
        'Jika teman terlihat cemberut, diam, atau matanya berkaca-kaca, itu tanda ia tidak nyaman.',
        'Kalau teman bilang "berhenti", kita harus langsung berhenti dan minta maaf.',
      ],
      storyTitle: 'Percakapan di Kantin',
      storyText:
        'Doni: "Haha, topimu kebesaran!" Raka: "Jangan diejek, Don, aku tidak suka." Doni: "Oh, maaf ya Raka. Aku tidak ulangi lagi."',
      keyMessage: 'Bercanda itu seru hanya jika semua teman ikut senang.',
      understandingQuestion: 'Apa yang harus kita lakukan jika teman berkata ia tidak suka candaan kita?',
      understandingOptions: [
        'Langsung berhenti dan meminta maaf',
        'Tetap mengejek sambil bilang jangan marah',
      ],
      understandingAnswerIndex: 0,
      understandingFeedback:
        'Hebat! Teman yang baik langsung berhenti saat melihat temannya tidak nyaman.',
    },
    upperGrade: {
      summary: 'Membedakan humor sehat dan candaan menyakitkan serta membaca tanda ketidaknyamanan.',
      paragraphs: [
        'Candaan sehat terjadi ketika semua pihak merasa nyaman dan ikut tertawa tanpa ada yang direndahkan. Sebaliknya, candaan yang menyakiti menertawakan kekurangan atau membuat satu orang merasa malu.',
        'Perhatikan tanda teman tidak nyaman: ia terdiam, menunduk, menjauh, tertawa terpaksa, atau meminta kita berhenti.',
        'Ketika teman meminta berhenti, segera hentikan candaan itu tanpa membela diri dengan kalimat "cuma bercanda".',
      ],
      storyTitle: 'Batas Candaan di Kelas',
      storyText:
        'Saat jam istirahat, Sinta melihat Raka hanya tertawa kecil lalu menunduk ketika teman-temannya menertawakan logat bicaranya. Sinta langsung mengingatkan agar mereka mengganti topik.',
      keyMessage:
        'Candaan berhenti menjadi lucu tepat di saat ada satu orang yang merasa terluka.',
      understandingQuestion: 'Manakah tanda bahwa suatu candaan mulai menyakiti teman?',
      understandingOptions: [
        'Teman terdiam, menunduk, atau meminta berhenti',
        'Semua teman tertawa bersama dengan akrab',
      ],
      understandingAnswerIndex: 0,
      understandingFeedback:
        'Tepat! Ekspresi menunduk atau diam sering menjadi tanda bahwa teman sedang tidak nyaman.',
    },
  },
  {
    id: 'bab-4',
    order: 4,
    title: '4. Mengenali Perasaan',
    shortTitle: 'Kenali Perasaan',
    illustrationKey: 'mascotRobot',
    isActive: true,
    lowerGrade: {
      summary: 'Belajar mengenal rasa sedih, takut, marah, malu, dan berani minta bantuan.',
      paragraphs: [
        'Setiap anak bisa merasa sedih, takut, marah, malu, atau cemas.',
        'Semua perasaan itu wajar. Kita perlu menghargai perasaan teman.',
        'Kalau hatimu terasa tidak nyaman atau takut, ceritakan kepada guru atau orang tua.',
      ],
      storyTitle: 'Raka Merasa Cemas',
      storyText:
        'Pagi ini Raka merasa takut masuk kelas karena kemarin diejek. Raka memberanikan diri bercerita kepada Bu Guru, dan hatinya langsung lega.',
      keyMessage: 'Perasaanmu penting. Ceritakan pada guru jika kamu merasa takut atau sedih.',
      understandingQuestion: 'Jika kamu merasa takut atau sedih di sekolah, apa yang sebaiknya dilakukan?',
      understandingOptions: [
        'Bercerita kepada Bu Guru atau orang tua',
        'Menyimpannya sendirian sambil menangis',
      ],
      understandingAnswerIndex: 0,
      understandingFeedback:
        'Benar! Bercerita kepada guru atau orang tua membuat masalah cepat mendapat bantuan.',
    },
    upperGrade: {
      summary: 'Memahami emosi diri dan orang lain serta pentingnya meminta dukungan saat bermasalah.',
      paragraphs: [
        'Perasaan seperti sedih, takut, marah, malu, cemas, dan tidak nyaman adalah sinyal alami tubuh ketika ada hal yang mengganggu.',
        'Menghargai perasaan teman berarti tidak meremehkan kesedihan mereka dan mau mendengarkan dengan penuh perhatian.',
        'Meminta bantuan kepada orang dewasa saat menghadapi masalah bukanlah tanda kelemahan, melainkan langkah bijak untuk menjaga diri.',
      ],
      storyTitle: 'Membaca Perasaan Sahabat',
      storyText:
        'Bima melihat Raka murung dan cemas menjelang jam pulang sekolah. Bima bertanya dengan lembut dan menemani Raka berbicara kepada Bu Guru.',
      keyMessage:
        'Mengenali perasaan membantu kita menjaga kesehatan hati diri sendiri dan berempati pada teman.',
      understandingQuestion: 'Mengapa kita perlu menghargai perasaan teman yang sedang sedih atau malu?',
      understandingOptions: [
        'Karena setiap orang berhak merasa dihargai dan didengarkan',
        'Karena perasaan sedih tidak pernah penting',
      ],
      understandingAnswerIndex: 0,
      understandingFeedback:
        'Betul sekali! Menghargai perasaan teman adalah dasar dari empati dan persahabatan.',
    },
  },
  {
    id: 'bab-5',
    order: 5,
    title: '5. Dampak Bullying',
    shortTitle: 'Dampak Bullying',
    illustrationKey: 'rakaBima',
    isActive: true,
    lowerGrade: {
      summary: 'Melihat akibat buruk bullying pada perasaan, teman, dan semangat belajar.',
      paragraphs: [
        'Bullying membuat teman sedih dan kehilangan senyum.',
        'Anak yang sering disakiti jadi takut bermain dan malas berangkat sekolah.',
        'Ingat, teman yang menjadi korban tidak pernah bersalah.',
      ],
      storyTitle: 'Sekolah Jadi Sepi bagi Raka',
      storyText:
        'Saat diejek, Raka sulit fokus membaca buku di kelas. Setelah Bu Guru dan teman-teman membantunya, Raka kembali bersemangat belajar.',
      keyMessage: 'Bullying merusak semangat belajar dan rasa aman di sekolah.',
      understandingQuestion: 'Bagaimana perasaan anak yang sering dirundung teman?',
      understandingOptions: [
        'Sedih, takut, dan sulit fokus belajar',
        'Menjadi lebih senang bermain',
      ],
      understandingAnswerIndex: 0,
      understandingFeedback:
        'Tepat! Bullying mengganggu perasaan, pertemanan, dan semangat belajar.',
    },
    upperGrade: {
      summary: 'Memahami dampak bullying pada emosi, pertemanan, prestasi, dan rasa aman.',
      paragraphs: [
        'Dampak pada perasaan: korban dapat merasa cemas, murung, dan kehilangan kepercayaan diri.',
        'Dampak pada pertemanan dan belajar: korban bisa menarik diri dari kelompok, sulit berkonsentrasi di kelas, dan enggan ke sekolah karena rasa aman terganggu.',
        'Korban tidak pernah bersalah atas perlakuan buruk yang diterimanya. Kita bersama-sama bertanggung jawab menciptakan sekolah yang aman.',
      ],
      storyTitle: 'Suasana Kelas yang Berubah',
      storyText:
        'Ketika ejekan dibiarkan di kelas, bukan hanya korban yang cemas—siswa lain pun merasa suasana belajar menjadi tegang dan tidak nyaman.',
      keyMessage:
        'Menghentikan bullying memulihkan rasa aman seluruh warga sekolah tanpa menyalahkan korban.',
      understandingQuestion: 'Siapa yang dirugikan ketika bullying dibiarkan terjadi di kelas?',
      understandingOptions: [
        'Korban dan seluruh suasana aman di sekolah',
        'Tidak ada yang dirugikan',
      ],
      understandingAnswerIndex: 0,
      understandingFeedback:
        'Benar! Bullying merugikan korban sekaligus merusak ketenangan belajar satu kelas.',
    },
  },
  {
    id: 'bab-6',
    order: 6,
    title: '6. Mengapa Bullying Terjadi?',
    shortTitle: 'Mengapa Terjadi?',
    illustrationKey: 'buGuru',
    isActive: true,
    lowerGrade: {
      summary: 'Memahami sebab terjadinya bullying tanpa membenarkan perbuatan buruk itu.',
      paragraphs: [
        'Kadang anak melakukan bullying karena ingin terlihat paling kuat.',
        'Ada juga yang ikut-ikutan teman supaya diterima kelompoknya.',
        'Ada pula yang belum belajar mengendalikan marah. Namun alasan apa pun tidak membuat bullying menjadi boleh.',
      ],
      storyTitle: 'Pelajaran untuk Doni',
      storyText:
        'Doni dulu ikut mengejek karena terbawa teman-temannya. Bu Guru menasihati Doni bahwa kita bertanggung jawab atas pilihan sikap kita sendiri.',
      keyMessage: 'Tidak ada alasan yang membenarkan bullying. Kita bertanggung jawab atas perbuatan kita.',
      understandingQuestion: 'Jika teman mengajak kita mengejek anak lain, apa sikap yang benar?',
      understandingOptions: [
        'Menolak ikut mengejek dan tetap bersikap baik',
        'Ikut saja karena takut dijauhi kelompok',
      ],
      understandingAnswerIndex: 0,
      understandingFeedback:
        'Hebat! Anak hebat berani memilih kebaikan dan tidak ikut-ikutan berbuat buruk.',
    },
    upperGrade: {
      summary: 'Mengenali pemicu perilaku bullying dan pentingnya tanggung jawab diri.',
      paragraphs: [
        'Bullying sering muncul karena dorongan ingin menguasai atau merendahkan orang lain, pengaruh kelompok sebaya, serta kurangnya empati dan pengendalian diri.',
        'Memahami penyebab ini membantu kita mencegahnya, bukan untuk mencari pembenaran.',
        'Setiap orang tetap bertanggung jawab penuh atas ucapan dan tindakannya. Kita selalu bisa memilih untuk bersikap adil dan menghargai sesama.',
      ],
      storyTitle: 'Berani Berpikir Mandiri',
      storyText:
        'Saat teman-temannya menertawakan siswa baru, Doni memilih tidak ikut dan mengingatkan bahwa perbuatan itu menyakiti orang lain.',
      keyMessage:
        'Memahami alasan munculnya bullying bukan berarti membenarkannya—setiap anak bertanggung jawab atas pilihannya.',
      understandingQuestion:
        'Mengapa kita tidak boleh membenarkan perilaku bullying meskipun pelakunya terbawa pengaruh teman?',
      understandingOptions: [
        'Karena setiap orang tetap bertanggung jawab atas tindakannya sendiri',
        'Karena pengaruh teman selalu memaksa orang berbuat jahat',
      ],
      understandingAnswerIndex: 0,
      understandingFeedback:
        'Tepat sekali! Kita selalu punya pilihan untuk menolak perbuatan yang menyakiti orang lain.',
    },
  },
  {
    id: 'bab-7',
    order: 7,
    title: '7. Jika Aku Mengalami Bullying',
    shortTitle: 'Jika Aku Mengalami',
    illustrationKey: 'buGuru',
    isActive: true,
    lowerGrade: {
      summary: 'Langkah aman menjaga diri saat diganggu atau disakiti teman.',
      paragraphs: [
        'Ingat: kamu tidak salah jika ada teman yang mengejek atau menyakitimu.',
        'Menjauh ke tempat ramai atau dekat Bu Guru. Tidak perlu membalas memukul.',
        'Segera ceritakan kepada guru atau orang tua. Jika diganggu di HP, simpan gambar buktinya.',
      ],
      storyTitle: 'Langkah Cepat Raka',
      storyText:
        'Saat dihadang di dekat gerbang, Raka tidak membalas mendorong. Ia segera berjalan masuk ke dekat ruang guru dan meminta bantuan.',
      keyMessage: 'Menjauh ke tempat aman dan bercerita ke guru adalah tindakan anak pemberani.',
      understandingQuestion: 'Jika ada yang mengancam atau mendorongmu, apa langkah paling aman?',
      understandingOptions: [
        'Menjauh ke tempat aman dan segera melapor ke guru',
        'Membalas memukul lebih keras',
      ],
      understandingAnswerIndex: 0,
      understandingFeedback:
        'Benar! Keselamatanmu paling utama. Menjauh dan meminta bantuan guru jauh lebih aman.',
    },
    upperGrade: {
      summary: 'Panduan lengkap menghadapi perundungan langsung maupun digital dengan aman.',
      paragraphs: [
        'Pertama, yakinkan dirimu bahwa korban tidak pernah bersalah atas perilaku pelaku.',
        'Kedua, menjauh ke tempat yang aman dan ramai jika memungkinkan, tanpa membalas dengan kekerasan yang dapat membahayakan dirimu.',
        'Ketiga, segera ceritakan kejadian kepada guru atau orang dewasa tepercaya. Jika terjadi di internet, simpan tangkapan layar (screenshot) sebagai bukti dan cari pertolongan secepatnya bila merasa terancam.',
      ],
      storyTitle: 'Menghadapi Ancaman dengan Tenang',
      storyText:
        'Raka menerima pesan ancaman di chat game. Ia tidak membalas dengan kata kasar, melainkan mengambil tangkapan layar dan langsung menunjukkannya kepada orang tua serta Bu Guru.',
      keyMessage:
        'Kamu berhak aman. Jangan simpan masalah sendirian—simpan bukti dan temui orang dewasa tepercaya.',
      understandingQuestion:
        'Apa fungsi menyimpan tangkapan layar (screenshot) saat mengalami gangguan di internet?',
      understandingOptions: [
        'Sebagai bukti yang membantu guru dan orang tua menanganinya',
        'Untuk disebarkan agar menjadi bahan tertawaan kelas',
      ],
      understandingAnswerIndex: 0,
      understandingFeedback:
        'Cerdas! Bukti tangkapan layar sangat membantu guru dan orang dewasa menghentikan gangguan digital.',
    },
  },
  {
    id: 'bab-8',
    order: 8,
    title: '8. Jika Aku Melihat Bullying',
    shortTitle: 'Jika Aku Melihat',
    illustrationKey: 'rakaBima',
    isActive: true,
    lowerGrade: {
      summary: 'Cara menolong teman yang diganggu dengan aman tanpa ikut berkelahi.',
      paragraphs: [
        'Jangan ikut tertawa atau ikut menyebarkan ejekan.',
        'Temani teman yang sedih dan ajak ia pergi ke tempat aman.',
        'Laporkan kepada Bu Guru agar masalah cepat selesai.',
      ],
      storyTitle: 'Bima Sahabat Pemberani',
      storyText:
        'Bima melihat Raka diejek di taman sekolah. Bima tidak berkelahi, ia langsung mengajak Raka pergi ke perpustakaan dan memberi tahu Bu Guru.',
      keyMessage: 'Menolong teman dengan cara aman membuat kita menjadi sahabat sejati.',
      understandingQuestion: 'Saat melihat teman diejek, apa yang sebaiknya kamu lakukan?',
      understandingOptions: [
        'Menemani teman menjauh ke tempat aman dan melapor ke guru',
        'Ikut tertawa agar tidak ikut diejek',
      ],
      understandingAnswerIndex: 0,
      understandingFeedback:
        'Tepat! Menemani korban dan melapor kepada guru adalah tindakan peduli yang aman.',
    },
    upperGrade: {
      summary: 'Peran saksi peduli (upstander) yang membantu korban tanpa membahayakan diri.',
      paragraphs: [
        'Ketika melihat perundungan, sikap diam atau ikut tertawa justru memperkuat pelaku. Jangan pula ikut menyebarkan foto atau gosipnya.',
        'Berikan dukungan kepada korban dengan cara aman, seperti mengajaknya meninggalkan tempat kejadian atau menemaninya berbicara.',
        'Segera laporkan kepada guru. Hindari tindakan nekat yang dapat membahayakan keselamatan dirimu sendiri.',
      ],
      storyTitle: 'Dukungan Aman di Lapangan',
      storyText:
        'Sinta melihat perselisihan memanas di lapangan. Alih-alih mendekat untuk berkelahi, Sinta memanggil guru piket dan mengajak korban menepi ke teras kelas.',
      keyMessage:
        'Menjadi penolong yang cerdas berarti mendukung korban dan melibatkan guru tanpa membahayakan diri.',
      understandingQuestion: 'Mengapa saksi tidak disarankan melakukan tindakan nekat saat melihat kekerasan fisik?',
      understandingOptions: [
        'Karena keselamatan diri juga penting; memanggil guru adalah cara paling aman',
        'Karena saksi tidak perlu peduli pada kejadian di sekolah',
      ],
      understandingAnswerIndex: 0,
      understandingFeedback:
        'Benar! Menjaga keselamatan diri sambil segera memanggil guru adalah langkah paling bijak.',
    },
  },
  {
    id: 'bab-9',
    order: 9,
    title: '9. Menjadi Teman yang Baik',
    shortTitle: 'Teman yang Baik',
    illustrationKey: 'sintaDoni',
    isActive: true,
    lowerGrade: {
      summary: 'Kebiasaan baik setiap hari: berbagi, mengajak bermain, dan berani minta maaf.',
      paragraphs: [
        'Setiap teman punya keunikan. Jangan mengejek kekurangan siapa pun.',
        'Ajak teman bermain bersama dan biasakan berbagi serta bekerja sama.',
        'Ucapkan kata baik. Kalau berbuat salah, segera minta maaf dan perbaiki sikap.',
      ],
      storyTitle: 'Bermain Bersama di Halaman',
      storyText:
        'Sinta mengajak anak baru ikut bermain lompat tali. Doni juga meminta maaf pada Raka dan meminjamkan pensil warna miliknya.',
      keyMessage: 'Kata-kata baik dan sikap mau meminta maaf membuat semua anak senang berteman.',
      understandingQuestion: 'Apa yang dilakukan teman yang baik jika tidak sengaja berbuat salah?',
      understandingOptions: [
        'Meminta maaf dan memperbaiki kesalahan',
        'Pergi menjauh dan pura-pura lupa',
      ],
      understandingAnswerIndex: 0,
      understandingFeedback:
        'Benar! Berani meminta maaf dan berbuat lebih baik adalah ciri sahabat sejati.',
    },
    upperGrade: {
      summary: 'Membangun persahabatan inklusif dengan empati, kerja sama, dan tanggung jawab.',
      paragraphs: [
        'Teman yang baik menghargai setiap perbedaan sifat, kemampuan, maupun latar belakang tanpa mengejek kekurangan orang lain.',
        'Kita dapat membangun kelas yang hangat dengan aktif mengajak teman yang sendirian bergabung, berbagi, dan bekerja sama dalam tugas kelompok.',
        'Mengucapkan kata-kata yang membangun serta bersedia meminta maaf dengan tulus saat keliru memperkuat rasa saling percaya.',
      ],
      storyTitle: 'Kelompok Belajar Sinta',
      storyText:
        'Saat guru membagi kelompok, Sinta memastikan tidak ada teman yang tersisa sendirian. Doni pun menepati janjinya untuk selalu berbicara sopan.',
      keyMessage:
        'Persahabatan tumbuh dari penghargaan, kata-kata baik, dan kemauan untuk memperbaiki diri.',
      understandingQuestion: 'Tindakan mana yang mencerminkan sikap teman yang baik?',
      understandingOptions: [
        'Mengajak teman yang sendirian bergabung dan menghargai pendapatnya',
        'Memilih-milih teman hanya yang paling populer saja',
      ],
      understandingAnswerIndex: 0,
      understandingFeedback:
        'Bagus sekali! Mengajak teman bergabung membuat tidak ada yang merasa terkucil.',
    },
  },
  {
    id: 'bab-10',
    order: 10,
    title: '10. Bijak Menggunakan Internet',
    shortTitle: 'Bijak Berinternet',
    illustrationKey: 'mascotRobot',
    isActive: true,
    lowerGrade: {
      summary: 'Aturan aman memakai HP: sopan berkomentar dan jaga rahasia diri.',
      paragraphs: [
        'Menyakiti teman lewat pesan atau komentar HP disebut cyberbullying.',
        'Tulis komentar yang sopan. Jangan kirim foto atau rahasia teman tanpa izin.',
        'Jika ada akun yang mengganggu, blokir dan minta bantuan orang tua atau guru.',
      ],
      storyTitle: 'Pesan Robot SAHABAT',
      storyText:
        'Robot SAHABAT mengingatkan: sebelum kirim pesan atau foto, tanya dulu pada diri sendiri apakah pesan itu sopan dan aman.',
      keyMessage: 'Jaga data pribadi dan gunakan internet hanya untuk hal yang baik dan sopan.',
      understandingQuestion: 'Bolehkah menyebarkan foto lucu teman ke grup tanpa izinnya?',
      understandingOptions: [
        'Tidak boleh, karena harus izin dan menghargai teman',
        'Boleh saja supaya semua orang tertawa',
      ],
      understandingAnswerIndex: 0,
      understandingFeedback:
        'Betul! Selalu minta izin sebelum membagikan foto atau informasi milik teman.',
    },
    upperGrade: {
      summary: 'Mencegah cyberbullying, menjaga privasi digital, dan menghadapi akun pengganggu.',
      paragraphs: [
        'Cyberbullying adalah tindakan menyakiti lewat pesan, komentar, gambar, atau platform digital. Jejak digital bisa bertahan lama dan sangat melukai.',
        'Biasakan menulis komentar yang baik, tidak menyebarkan foto atau informasi pribadi teman tanpa izin, serta menjaga data pribadimu (alamat, nomor telepon, kata sandi).',
        'Jika menemui akun pengganggu, segera blokir, laporkan fitur akun tersebut, simpan bukti, dan minta bantuan orang dewasa.',
      ],
      storyTitle: 'Aturan Emas Grup Kelas',
      storyText:
        'Siswa kelas 5 sepakat membuat aturan grup chat: dilarang mengirim stiker mengejek, dilarang menyebar foto tanpa izin, dan selalu saling mengingatkan dengan sopan.',
      keyMessage:
        'Keamanan digital dimulai dari menjaga data pribadi, menghargai privasi teman, dan berani melapor.',
      understandingQuestion:
        'Langkah apa yang paling tepat saat menerima pesan kasar berulang dari akun tidak dikenal?',
      understandingOptions: [
        'Simpan bukti, blokir dan laporkan akun, lalu beri tahu orang tua atau guru',
        'Balas dengan kata kasar yang lebih keras dan berikan alamat rumah',
      ],
      understandingAnswerIndex: 0,
      understandingFeedback:
        'Tepat! Blokir, laporkan, simpan bukti, dan minta pendampingan orang dewasa.',
    },
  },
  {
    id: 'bab-11',
    order: 11,
    title: '11. Berani Berkata Tidak',
    shortTitle: 'Berani Berkata Tidak',
    illustrationKey: 'rakaBima',
    isActive: true,
    lowerGrade: {
      summary: 'Mengenal batas diri dan berani berkata "Tolong berhenti, aku tidak suka."',
      paragraphs: [
        'Tubuh dan perasaanmu adalah milikmu yang harus dihormati.',
        'Jika ada teman berbuat tidak nyaman, katakan dengan tegas: "Tolong berhenti, aku tidak suka."',
        'Kita juga harus menghargai batasan teman jika ia berkata tidak suka.',
      ],
      storyTitle: 'Suara Tegas Raka',
      storyText:
        'Saat temannya terus menarik tasnya, Raka berdiri tegak dan berkata jelas, "Tolong berhenti, aku tidak suka!" lalu berjalan ke dekat Bu Guru.',
      keyMessage: 'Berani berkata tidak dengan sopan dan tegas membantu menjaga dirimu.',
      understandingQuestion: 'Kalimat mana yang tepat saat kamu tidak nyaman dengan perlakuan teman?',
      understandingOptions: [
        '"Tolong berhenti, aku tidak suka."',
        'Diam saja walaupun sebenarnya takut',
      ],
      understandingAnswerIndex: 0,
      understandingFeedback:
        'Hebat! Menyampaikan batas diri dengan tenang dan tegas sangat penting.',
    },
    upperGrade: {
      summary: 'Menetapkan batasan pribadi yang sehat, asertif, dan menghargai batasan sesama.',
      paragraphs: [
        'Mengenali batasan diri berarti mengetahui perilaku apa yang dapat diterima dan apa yang membuatmu tidak aman atau tidak nyaman.',
        'Sikap asertif adalah berani menolak dengan tenang dan tegas—misalnya mengucapkan, "Tolong berhenti, aku tidak suka"—tanpa perlu berteriak atau memukul.',
        'Sama pentingnya, ketika teman menetapkan batasan, kita wajib menghargainya dan segera mencari pertolongan jika batasan kita terus dilanggar.',
      ],
      storyTitle: 'Latihan Asertif di Kelas',
      storyText:
        'Bu Guru melatih siswa berpasangan mempraktikkan kalimat penolakan yang tenang sambil menatap lawan bicara dan segera melangkah ke area aman.',
      keyMessage:
        'Berani berkata tidak melindungi diri kita sekaligus melatih kita menghormati batas orang lain.',
      understandingQuestion: 'Apa arti menghargai batasan orang lain?',
      understandingOptions: [
        'Segera berhenti ketika teman menyatakan tidak nyaman atau menolak',
        'Tetap memaksa teman menuruti kemauan kita',
      ],
      understandingAnswerIndex: 0,
      understandingFeedback:
        'Benar! Saling menghormati batasan membuat pertemanan terasa aman dan nyaman.',
    },
  },
  {
    id: 'bab-12',
    order: 12,
    title: '12. Sekolah Aman dan Ramah Anak',
    shortTitle: 'Sekolah Aman',
    illustrationKey: 'celebration',
    isActive: true,
    lowerGrade: {
      summary: 'Semua warga sekolah bekerja sama menjaga kelas yang rukun dan ramah anak.',
      paragraphs: [
        'Di sekolah aman, semua anak saling menghormati dan senang membantu.',
        'Siswa menjaga sikap baik, guru membimbing dan melindungi, sekolah membuat aturan ramah anak.',
        'Ayo buat janji: aku mau menjadi sahabat yang baik bagi semua teman!',
      ],
      storyTitle: 'Janji Kelas SAHABAT',
      storyText:
        'Raka, Bima, Sinta, Doni, dan seluruh teman kelas berjanji bersama Bu Guru untuk saling menjaga dan tidak mengejek siapa pun.',
      keyMessage: 'Sekolah aman terwujud saat siswa, guru, dan sekolah saling peduli.',
      understandingQuestion: 'Siapa yang berperan menciptakan sekolah yang aman dan ramah anak?',
      understandingOptions: [
        'Siswa, guru, dan seluruh warga sekolah bersama-sama',
        'Hanya kepala sekolah saja',
      ],
      understandingAnswerIndex: 0,
      understandingFeedback:
        'Tepat sekali! Semua warga sekolah bekerja sama menjaga budaya saling menghargai.',
    },
    upperGrade: {
      summary: 'Membangun budaya kelas harmonis dan komitmen bersama sebagai Duta SAHABAT.',
      paragraphs: [
        'Sekolah aman dan ramah anak terwujud ketika setiap kelas menumbuhkan budaya saling menghormati, mendengar, dan membantu.',
        'Siswa berperan aktif menjadi sahabat peduli, guru berperan membimbing serta menindaklanjuti aduan dengan bijak, dan sekolah menegakkan perlindungan anak.',
        'Dengan mengucapkan janji menjadi sahabat yang baik, kamu ikut menjaga lingkungan belajar yang bebas dari perundungan.',
      ],
      storyTitle: 'Deklarasi Sekolah Aman SDN Paluhombo 02',
      storyText:
        'Seluruh siswa kelas 1 sampai 6 berkumpul di halaman sekolah bersama Bu Guru dan Robot SAHABAT untuk menyatakan ikrar persahabatan.',
      keyMessage:
        'Berani Peduli, Berani Melindungi: sekolah harmonis dimulai dari langkah kecil kita setiap hari.',
      understandingQuestion:
        'Apa tindakan nyata siswa untuk menjaga budaya sekolah aman setiap hari?',
      understandingOptions: [
        'Saling membantu, berbicara sopan, dan berani melapor jika ada perundungan',
        'Membiarkan masalah di kelas selama bukan diri sendiri yang mengalaminya',
      ],
      understandingAnswerIndex: 0,
      understandingFeedback:
        'Luar biasa! Kamu siap menjadi sahabat yang peduli dan melindungi teman.',
    },
  },
];

export const INITIAL_QUESTIONS: QuizQuestion[] = [
  // 1. Tebak Jenis Bullying
  {
    id: 'q-tj-1',
    quizTypeId: 'tebak-jenis',
    gradeBand: 'all',
    illustrationKey: 'rakaBima',
    prompt: 'Memukul, mendorong, atau merusak buku milik teman termasuk jenis bullying apa?',
    options: ['Bullying fisik', 'Bullying verbal', 'Bullying sosial', 'Cyberbullying'],
    correctIndex: 0,
    friendlyExplanation: 'Menyakiti tubuh atau merusak barang teman secara langsung adalah bullying fisik.',
  },
  {
    id: 'q-tj-2',
    quizTypeId: 'tebak-jenis',
    gradeBand: 'all',
    illustrationKey: 'sintaDoni',
    prompt: 'Memberi julukan buruk dan mengejek suara teman termasuk jenis bullying apa?',
    options: ['Bullying fisik', 'Bullying verbal', 'Bullying sosial', 'Cyberbullying'],
    correctIndex: 1,
    friendlyExplanation: 'Menyakiti menggunakan kata-kata kasar, hinaan, atau julukan disebut bullying verbal.',
  },
  {
    id: 'q-tj-3',
    quizTypeId: 'tebak-jenis',
    gradeBand: 'all',
    illustrationKey: 'heroSchool',
    prompt: 'Mengajak teman-teman menjauhi dan tidak mengajak satu anak bermain disebut...',
    options: ['Bullying fisik', 'Bullying verbal', 'Bullying sosial', 'Candaan sehat'],
    correctIndex: 2,
    friendlyExplanation: 'Mengucilkan atau merusak pertemanan seseorang adalah bullying sosial.',
  },
  {
    id: 'q-tj-4',
    quizTypeId: 'tebak-jenis',
    gradeBand: 'all',
    illustrationKey: 'mascotRobot',
    prompt: 'Mengirim komentar menyakitkan atau stiker ejekan di grup chat kelas disebut...',
    options: ['Cyberbullying', 'Bullying fisik', 'Permainan sehat', 'Diskusi kelompok'],
    correctIndex: 0,
    friendlyExplanation: 'Perundungan yang dilakukan melalui HP, pesan, atau internet adalah cyberbullying.',
  },

  // 2. Bercanda atau Menyakiti?
  {
    id: 'q-bm-1',
    quizTypeId: 'bercanda-menyakiti',
    gradeBand: 'all',
    illustrationKey: 'heroSchool',
    prompt: 'Bermain tebak-tebakan lucu saat istirahat dan semua anak ikut tertawa senang.',
    options: ['Bercanda yang sehat', 'Menyakiti / Bullying'],
    correctIndex: 0,
    friendlyExplanation: 'Semua anak merasa senang dan nyaman, tidak ada yang direndahkan.',
  },
  {
    id: 'q-bm-2',
    quizTypeId: 'bercanda-menyakiti',
    gradeBand: 'all',
    illustrationKey: 'rakaBima',
    prompt: 'Menertawakan bentuk tubuh teman setiap hari walau ia menunduk dan terlihat sedih.',
    options: ['Bercanda yang sehat', 'Menyakiti / Bullying'],
    correctIndex: 1,
    friendlyExplanation: 'Candaan yang membuat teman sedih dan dilakukan berulang bukanlah bercanda, melainkan menyakiti.',
  },
  {
    id: 'q-bm-3',
    quizTypeId: 'bercanda-menyakiti',
    gradeBand: 'all',
    illustrationKey: 'sintaDoni',
    prompt: 'Teman berkata "Tolong berhenti, aku tidak suka", lalu kita langsung berhenti dan minta maaf.',
    options: ['Sikap menghargai teman', 'Menyakiti / Bullying'],
    correctIndex: 0,
    friendlyExplanation: 'Berhenti segera saat teman tidak nyaman menunjukkan kamu menghargai perasaan teman.',
  },

  // 3. Benar atau Salah
  {
    id: 'q-bs-1',
    quizTypeId: 'benar-salah',
    gradeBand: 'all',
    illustrationKey: 'buGuru',
    prompt: 'Satu kejadian memukul atau mengancam teman tetap harus ditangani guru walau baru terjadi satu kali.',
    options: ['Benar', 'Salah'],
    correctIndex: 0,
    friendlyExplanation: 'Benar! Setiap kekerasan membahayakan keselamatan siswa dan harus segera ditangani.',
  },
  {
    id: 'q-bs-2',
    quizTypeId: 'benar-salah',
    gradeBand: 'all',
    illustrationKey: 'mascotRobot',
    prompt: 'Anak yang menjadi korban bullying bersalah karena tidak bisa melawan.',
    options: ['Benar', 'Salah'],
    correctIndex: 1,
    friendlyExplanation: 'Salah! Korban tidak pernah bersalah karena menjadi korban perundungan.',
  },
  {
    id: 'q-bs-3',
    quizTypeId: 'benar-salah',
    gradeBand: 'all',
    illustrationKey: 'celebration',
    prompt: 'Melapor kepada Bu Guru saat melihat teman dirundung adalah tindakan berani melindungi.',
    options: ['Benar', 'Salah'],
    correctIndex: 0,
    friendlyExplanation: 'Benar! Melapor bertujuan menolong agar teman kembali aman, bukan tukang adu.',
  },

  // 4. Pilih Tindakan yang Tepat
  {
    id: 'q-tt-1',
    quizTypeId: 'tindakan-tepat',
    gradeBand: '1-3',
    illustrationKey: 'rakaBima',
    prompt: 'Jika temanmu diejek di halaman sekolah, apa yang paling baik kamu lakukan?',
    options: [
      'Ajak temanmu menjauh ke tempat aman dan beri tahu Bu Guru',
      'Ikut tertawa supaya ramai',
      'Membalas memukul anak yang mengejek',
    ],
    correctIndex: 0,
    friendlyExplanation: 'Menemani korban menjauh dan melapor ke guru menjaga semua tetap aman.',
  },
  {
    id: 'q-tt-2',
    quizTypeId: 'tindakan-tepat',
    gradeBand: '4-6',
    illustrationKey: 'mascotRobot',
    prompt: 'Jika kamu menerima pesan ejekan berulang kali di grup chat, tindakan terbaik adalah...',
    options: [
      'Simpan screenshot sebagai bukti, jangan membalas kasar, dan beri tahu orang tua atau guru',
      'Balas dengan kata-kata yang lebih kasar agar pelaku takut',
      'Sebarkan tangkapan layar ke seluruh sekolah untuk membalasnya',
    ],
    correctIndex: 0,
    friendlyExplanation: 'Menyimpan bukti dan melapor kepada orang dewasa membantu menyelesaikan cyberbullying dengan aman.',
  },
  {
    id: 'q-tt-3',
    quizTypeId: 'tindakan-tepat',
    gradeBand: 'all',
    illustrationKey: 'buGuru',
    prompt: 'Saat merasa tidak aman karena diancam teman, langkah pertama adalah...',
    options: [
      'Menjauh ke tempat ramai atau ruang guru dan mencari pertolongan',
      'Berdiam diri di tempat sepi tanpa memberi tahu siapa pun',
      'Membalas ancaman dengan ancaman yang sama',
    ],
    correctIndex: 0,
    friendlyExplanation: 'Keselamatanmu paling utama. Menjauh dan menemui guru langsung melindungimu.',
  },

  // 5. Cerita dan Solusi
  {
    id: 'q-cs-1',
    quizTypeId: 'cerita-solusi',
    gradeBand: 'all',
    illustrationKey: 'sintaDoni',
    prompt:
      'Cerita: Siswa baru di kelas 3 duduk sendirian saat istirahat karena belum punya teman. Apa solusi terbaik?',
    options: [
      'Menyapanya ramah dan mengajaknya bermain bersama kelompok kita',
      'Membiarkannya sendiri karena belum kenal',
      'Menertawakan tasnya yang berbeda',
    ],
    correctIndex: 0,
    friendlyExplanation: 'Mengajak teman baru bermain menumbuhkan rasa aman dan persahabatan di kelas.',
  },
  {
    id: 'q-cs-2',
    quizTypeId: 'cerita-solusi',
    gradeBand: 'all',
    illustrationKey: 'rakaBima',
    prompt:
      'Cerita: Doni sadar kemarin ia mengejek sepatu Raka sampai Raka murung. Apa solusi paling baik untuk Doni?',
    options: [
      'Menemui Raka, meminta maaf dengan tulus, dan berjanji tidak mengulanginya',
      'Berpura-pura lupa agar tidak malu',
      'Mengatakan Raka terlalu sensitif',
    ],
    correctIndex: 0,
    friendlyExplanation: 'Meminta maaf dengan tulus dan berubah menjadi lebih baik adalah sikap anak hebat.',
  },

  // 6. Tantangan Sahabat
  {
    id: 'q-ts-1',
    quizTypeId: 'tantangan-sahabat',
    gradeBand: 'all',
    illustrationKey: 'mascotRobot',
    prompt: 'Kalimat tegas dan sopan untuk menjaga batasan dirimu adalah...',
    options: [
      '"Tolong berhenti, aku tidak suka."',
      '"Awas ya, nanti kubalas!"',
      'Diam saja sambil menunduk',
    ],
    correctIndex: 0,
    friendlyExplanation: 'Kalimat asertif membantu kita menolak perlakuan tidak nyaman secara tenang.',
  },
  {
    id: 'q-ts-2',
    quizTypeId: 'tantangan-sahabat',
    gradeBand: 'all',
    illustrationKey: 'celebration',
    prompt: 'Manakah yang merupakan aturan aman menggunakan internet bagi siswa SD?',
    options: [
      'Tidak menyebarkan foto teman tanpa izin dan menjaga data pribadi',
      'Menulis komentar apa saja tanpa memikirkan perasaan orang lain',
      'Membagikan alamat rumah kepada orang baru di game online',
    ],
    correctIndex: 0,
    friendlyExplanation: 'Menjaga data pribadi dan menghormati privasi teman membuat kita aman di internet.',
  },
  {
    id: 'q-ts-3',
    quizTypeId: 'tantangan-sahabat',
    gradeBand: '4-6',
    illustrationKey: 'buGuru',
    prompt: 'Mengapa penting membedakan konflik biasa dan bullying?',
    options: [
      'Agar kita tahu pola perilaku berulang dan ketidakseimbangan kekuatan, sambil tetap menangani setiap kekerasan',
      'Supaya perkelahian biasa tidak perlu dilerai',
      'Agar pelaku bullying bisa dimaklumi',
    ],
    correctIndex: 0,
    friendlyExplanation: 'Pemahaman ini membantu kita bertindak tepat dan tetap melindungi korban dari segala kekerasan.',
  },
];

export const INITIAL_STUDENTS: StudentAccount[] = OFFICIAL_STUDENT_ROSTER.map((s) => ({
  id: s.id,
  fullName: s.fullName,
  grade: s.grade,
  absentNumber: s.absentNumber,
  completedChapters: [],
  quizResults: [],
  pledgeSigned: false,
  lastActiveAt: '',
}));

export const INITIAL_HELP_REPORTS: HelpReport[] = [
  {
    id: 'rep-1',
    reporterLabel: 'Siswa Kelas 4',
    reporterGrade: 4,
    whoNeedsHelp: 'Teman saya',
    whatHappened: 'Dikucilkan',
    story:
      'Saat istirahat di halaman sekolah, teman saya tidak diajak bermain dan disuruh menjauh oleh kelompok lain.',
    whenHappened: 'Sudah beberapa kali',
    whereHappened: 'Di halaman sekolah',
    feelsUnsafeNow: false,
    status: 'Sedang Ditangani',
    followUpNote: 'Wali kelas 4 sudah melakukan pembinaan kelompok bermain bersama.',
    createdAt: new Date(Date.now() - 1000 * 60 * 140).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
  },
];
