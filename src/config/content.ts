// ============================================================================
// KONFIGURASI TERPUSAT — UNTUK ADIS DARI FAT
// Semua teks, path aset, password, dan nomor WhatsApp ada di file ini
// agar Fat bisa dengan mudah mengubah atau menambahkan isi surat kapan saja.
// ============================================================================

export interface PolaroidMemory {
  id: number;
  type: 'image' | 'video';
  src: string;
  caption: string;
  rotation: number; // Derajat kemiringan polaroid agar terasa alami di tali jemuran
}

export const APP_CONFIG = {
  senderName: 'Fat',
  recipientName: 'Adista',
  mascotName: 'Kucing Punk',

  // Password 6 digit (terbagi 3 pasang: 27 - 19 - 07)
  password: {
    full: '271907',
    pairs: ['27', '19', '07'] as const,
    hintDelayMs: 3 * 60 * 1000, // 3 menit sebelum bantuan muncul otomatis
  },

  // Konfigurasi WhatsApp Tujuan
  whatsapp: {
    phoneNumber: '6282140811418',
    forgiveMessage: 'makasih banyak yaa kak atas hadiah semua ini💕',
    notForgiveMessage:
      'terimakasih atas semua ini, aku harap kamu tidak memikirkan ku lagi👌',
  },

  // Path Aset Lokal di public/assets/ (case-sensitive untuk Vercel)
  assets: {
    bgm: '/assets/bgm.mp3',
    lyrics: '/assets/lyrics.lrc',
    meow: '/assets/meow.mp3',
    kucingPunkPhoto: '/assets/kucing punk.jpeg',
  },

  // Informasi Lagu Latar
  music: {
    title: "I Love You, I'm Sorry",
    artist: 'Gracie Abrams',
  },

  // ==========================================================================
  // TAHAP 1: WELCOME PAGE & PERKENALAN KUCING PUNK (4 LANGKAH INTERAKTIF)
  // ==========================================================================
  stage1: {
    dialogues: [
      'Eh?! Aduh ketahuan lagi ngejar kecoa deh... Halo Adista! Kenalin, aku Kucing Punk. Masih inget aku kan? Tenang, sekarang aku berhenti main-main dan bakal nemenin kamu di sini kok!',
      'Eh?! Lihat deh itu... foto siapa yang terbang kesini? Wah, ganteng banget mirip aku ya! Kangen yaa sama aku?',
      'Yah, terhempas angin lagi fotonya...',
      'Oh iya! Sebelum kita mulai perjalanan kecil ini, nyalain volume laptop/HP kamu atau pakai earphone dulu yaa biar suasananya kerasa banget!',
    ],
    polaroidCaption: 'Kucing Punk ✨',
    leadOutDialogue: 'Ayo ikut aku ke sebelah sini Adista~',
    nextButtonLabel: 'Lanjut 🐾',
    step2ButtonLabel: 'Selanjutnya →',
    step3ButtonLabel: 'Lanjut →',
    startButtonLabel: 'Mulai Perjalanan ✨',
  },

  // ==========================================================================
  // TAHAP 2: HALAMAN PASSWORD (6 KOTAK: XX - XX - XX)
  // ==========================================================================
  stage2: {
    title: 'Kode Rahasia Kita',
    subtitle: 'Masukkan 6 angka spesial untuk membuka suratnya',
    initialDialogue:
      'Waduh hampir aja ketimpa! Nah, coba masukin 6 angka rahasianya di kotak ini! Coba perhatiin lagi tanggal-tanggal di longtext WA yang barusan kamu baca loh~',
    wrongDialogue: 'Waduh salah, coba inget lagi pelan-pelan~',
    successDialogue: 'Yeay bener!! Pinter banget sih Adista, yuk kita buka suratnya~ ✨',
    helpButtonLabel: 'Butuh bantuan Punk?',
    hints: {
      step1:
        'Hehe bingung ya? Masa kamu lupa sih... Coba perhatiin lagi longtext di WA tadi, tanggal berapa waktu kalian pertama kali chat di WA?',
      step2:
        'Nah pinter! Sekarang yang tengah nih, coba lihat lagi di longtext WA tadi, tanggal berapa waktu kamu bikin buket bunga kertas spesial itu?',
      step3:
        'Dikit lagi kebuka! Dua angka terakhir di longtext WA tadi: tanggal berapa waktu kamu ngehubungin lagi cuma buat nanyain kabar pas kalian udah nggak kabaran?',
    },
  },

  // ==========================================================================
  // TAHAP 3: AMPLOP MERAH, SURAT PANJANG & BUNGA KERTAS
  // ==========================================================================
  stage3: {
    envelopeDialogue: 'Ada titipan surat buat kamu tuh, klik amplopnya buat buka!',
    envelopeHint: 'Ketuk amplop merah untuk membuka',
    letterTitle: 'Untuk Adista,',
    letterSignature: '— Dari aku',
    saveNoteButtonLabel: 'Simpan Note Ini',
    foldedNoteText: 'I Love You',
    bouquetDialogue:
      'Suratnya udah dilipat rapi dan diselipin ke buket bunga kertas ini buat kamu, Adista... Yuk liat kenangan selanjutnya 🌹',
    continueFromBouquetLabel: 'Lihat Galeri Kenangan →',

    // Komentar kecil Kucing Punk saat Adista sedang membaca surat
    readingComments: [
      'Pelan-pelan aja bacanya ya Adista, aku temenin dari pojok sini~',
      'Surat ini ditulis beneran tulus dari hati loh, Adista...',
      'Kalau udah selesai baca, klik "Simpan Note Ini" di bagian paling bawah ya 🐾',
    ],

    // ------------------------------------------------------------------------
    // DRAFT SURAT PERMINTAAN MAAF
    // Setiap string di dalam array akan tampil sebagai satu paragraf terpisah.
    // ------------------------------------------------------------------------
    letterParagraphs: [
      'Halo Adista, makasih ya sudah mau meluangkan waktu buat buka sampai sejauh ini. Aku bikin ini bukan karena hari spesial apa-apa, tapi murni karena ada rasa bersalah yang selama ini masih ganjel di hati aku.',
      'Aku sadar dulu waktu kita lagi dekat-dekatnya lewat chat, aku malah menyia-nyiakan kepercayaan kamu dan dekat sama orang lain sampai akhirnya kamu kecewa dan milih buat berhenti saling berkabar.',
      'Maaf ya Adista, aku beneran minta maaf dengan sungguh-sungguh atas sikap aku waktu itu. Aku nyesel banget udah bikin kamu ngerasa nggak dihargai.',
      'Lewat cara sederhana ini, aku cuma pengen nebus kesalahanku dan jujur kalau aku masih punya harapan buat bisa dekat lagi, memperbaiki semuanya dari awal, dan jalan bareng kamu lagi kalau kamu masih kasih aku satu kesempatan...',
    ],
  },

  // ==========================================================================
  // TAHAP 4: GALERI KENANGAN POLAROID & NOTIFIKASI TELEPON
  // ==========================================================================
  stage4: {
    title: 'Tali Kenangan',
    subtitle: 'Beberapa momen kecil yang nggak pernah aku lupain',
    ringDelayMs: 3 * 60 * 1000, // 3 menit sebelum notifikasi telepon muncul otomatis
    quickContinueLabel: 'Lanjut →',
    admiringDialogues: [
      'Wahh foto-foto kamu di sini cantik banget sih Adista... aku ikut liatin ya~',
      'Semua kenangan ini disimpen rapi banget dari dulu sampai sekarang loh!',
      'Coba geser & liat satu-satu pelan-pelan ya, setiap fotonya punya cerita sendiri ✨',
    ],
    phoneRingingDialogue:
      'Eh Adista, liat deh di sebelah kanan! Ada panggilan masuk dari Fat tuh, coba pencet tombolnya buat diangkat!',
    memories: [
      {
        id: 1,
        type: 'image',
        src: '/assets/Kenangan 1.jpeg',
        caption: 'pap kedua yang kamu kasih meskpun cuman sehelai rambut aja',
        rotation: -3.5,
      },
      {
        id: 2,
        type: 'image',
        src: '/assets/Kenangan 2.jpeg',
        caption: 'pap muka full pertama meskipun hitam putih dan ada stikernya',
        rotation: 2.8,
      },
      {
        id: 3,
        type: 'image',
        src: '/assets/Kenangan 3.jpeg',
        caption: 'bunga yang kamu buat sendiri tetapi ga sampe ke tangan ku',
        rotation: -2.2,
      },
      {
        id: 4,
        type: 'image',
        src: '/assets/Kenangan 4.jpeg',
        caption: 'foto yang buat aku pernah sating banget karena terlalu cantik',
        rotation: 3.2,
      },
      {
        id: 5,
        type: 'video',
        src: '/assets/Kenangan 5.mp4',
        caption:
          'foto/video yang memperlihatkan mu bersih tanpa filter dan juga stiker',
        rotation: -2.6,
      },
    ] as PolaroidMemory[],
  },

  // ==========================================================================
  // TAHAP 5: CARD PANGGILAN BERAKHIR & REDIRECT WHATSAPP
  // ==========================================================================
  stage5: {
    callerName: 'Fat',
    callStatus: 'Panggilan telah berakhir',
    question: 'Setelah semua yang udah terjadi, apakah kamu mau memaafkan aku?',
    rejectButtonLabel: 'Tidak, aku tidak akan memaafkanmu',
    forgiveButtonLabel: 'Ya, aku memaafkanmu',
    closingDialogueBeforeChoice:
      'Panggilannya udah berakhir... Tapi ada satu pertanyaan penting dari Kak Fat buat kamu, Adista.',
    closingDialogueAfterChoice:
      'Apapun keputusanmu, makasih udah mau dengerin isi hati Kak Fat sampai akhir ya Adista~',
    whatsappButtonLabel: 'Hubungi Fat di WhatsApp 💬',
  },
};

export function getWhatsAppUrl(choice: 'forgive' | 'reject'): string {
  const text =
    choice === 'forgive'
      ? APP_CONFIG.whatsapp.forgiveMessage
      : APP_CONFIG.whatsapp.notForgiveMessage;
  return `https://wa.me/${APP_CONFIG.whatsapp.phoneNumber}?text=${encodeURIComponent(text)}`;
}
