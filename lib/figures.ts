// Kilas Tokoh: bacaan gratis ±1 menit. Setiap fakta di sini punya sumber di daftar `sources`.
// Catatan: tokoh di sini BUKAN daftar volume yang akan terbit. Daftar volume ada di lib/data.ts.

export type Figure = {
  slug: string;
  name: string;
  years: string;
  field: string;
  /** Satu kalimat pemikat, dipakai di kartu dan pembuka artikel. */
  hook: string;
  story: string[];
  mindset: { title: string; body: string };
  actions: string[];
  timeline: { y: string; t: string }[];
  sources: { label: string; url: string }[];
  photo: { credit: string; license: string; url: string };
  /** Kalau tokohnya sudah punya e-book. */
  product?: string;
};

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(" ", "_"))}`;
const wiki = (page: string) => ({ label: `Wikipedia, “${page.replaceAll("_", " ")}”`, url: `https://en.wikipedia.org/wiki/${page}` });

export const figures: Figure[] = [
  {
    slug: "steve-jobs",
    name: "Steve Jobs",
    years: "1955–2011",
    field: "Teknologi",
    hook: "Ia membenahi Apple dengan memangkas.",
    story: [
      "Pada 1976, Steve Jobs dan Steve Wozniak memulai Apple dari sebuah rumah di Los Altos.",
      "Ia keluar pada 1985, lalu kembali pada 1997 saat Apple sedang goyah. Langkah pertamanya: memangkas sekitar 70% produk hingga tersisa empat.",
      "Sepuluh tahun kemudian, ia memperkenalkan iPhone.",
    ],
    mindset: {
      title: "Fokus berarti berani berkata tidak",
      body: "Fokus adalah memilih apa yang tidak dikerjakan.",
    },
    actions: ["Tulis semua hal yang sedang kamu kerjakan.", "Lingkari dua yang paling penting.", "Tunda satu hal lain minggu ini, tanpa rasa bersalah."],
    timeline: [
      { y: "1971", t: "Bertemu Steve Wozniak" },
      { y: "1976", t: "Memulai Apple di Los Altos" },
      { y: "1985", t: "Keluar dari Apple dan mendirikan NeXT" },
      { y: "1997", t: "Kembali ke Apple dan memangkas lini produk" },
      { y: "2007", t: "Memperkenalkan iPhone" },
    ],
    sources: [wiki("Steve_Jobs"), { label: "Catatan cek fakta likebook Vol. 01", url: "/tentang#klimaks" }],
    photo: { credit: "Bernard Gotfryd, 1984", license: "Domain publik (Library of Congress)", url: "https://www.loc.gov/pictures/item/2020731396/" },
    product: "think-different-steve-jobs",
  },
  {
    slug: "kartini",
    name: "R.A. Kartini",
    years: "1879–1904",
    field: "Tokoh Indonesia",
    hook: "Tubuhnya dipingit, pikirannya menyeberangi lautan.",
    story: [
      "Kartini lahir di Jepara pada 1879. Seperti gadis bangsawan Jawa pada zamannya, ia harus menjalani pingitan.",
      "Dari rumah, ia menulis surat kepada sahabat pena di Eropa: tentang pendidikan, kebebasan, dan nasib perempuan.",
      "Ia lalu membuka sekolah perempuan di Rembang. Kartini wafat pada usia 25 tahun, dan surat-suratnya terbit tujuh tahun kemudian.",
    ],
    mindset: {
      title: "Mulai dari alat yang ada di tangan",
      body: "Ia hanya punya pena, bahasa, dan waktu. Ia memakai ketiganya sampai habis.",
    },
    actions: ["Tulis satu hal yang terasa menghalangimu.", "Tulis tiga alat yang sudah kamu punya hari ini.", "Pakai salah satunya selama 15 menit malam ini."],
    timeline: [
      { y: "1879", t: "Lahir di Mayong, Jepara" },
      { y: "1891", t: "Memasuki masa pingitan" },
      { y: "1903", t: "Pindah ke Rembang dan membuka sekolah perempuan" },
      { y: "1911", t: "Surat-suratnya terbit sebagai “Door Duisternis tot Licht”" },
      { y: "1964", t: "Ditetapkan sebagai Pahlawan Nasional" },
    ],
    sources: [wiki("Kartini")],
    photo: { credit: "Tropenmuseum", license: "CC BY-SA 3.0", url: commons("COLLECTIE TROPENMUSEUM Portret van Raden Ajeng Kartini TMnr 10018776.jpg") },
  },
  {
    slug: "marie-curie",
    name: "Marie Curie",
    years: "1867–1934",
    field: "Sains",
    hook: "Satu ton bijih demi sepersepuluh gram hasil.",
    story: [
      "Marie Curie lahir di Warsawa, saat kampus di sana tertutup bagi perempuan. Ia belajar di kampus rahasia, lalu pindah ke Prancis.",
      "Pada 1898, ia dan Pierre mengumumkan dua unsur baru: polonium dan radium.",
      "Dari satu ton bijih, ia hanya mendapat sepersepuluh gram radium klorida. Ia kemudian meraih dua Nobel.",
    ],
    mindset: {
      title: "Tekun pada proses yang tidak terlihat",
      body: "Hasil besar lahir dari kerja membosankan yang diulang terus.",
    },
    actions: ["Pilih satu keterampilan yang ingin kamu kuasai.", "Latih 20 menit sehari selama tujuh hari.", "Catat jumlah latihannya, bukan hasilnya."],
    timeline: [
      { y: "1867", t: "Lahir di Warsawa" },
      { y: "1891", t: "Pindah ke Prancis untuk kuliah" },
      { y: "1898", t: "Mengumumkan polonium dan radium" },
      { y: "1903", t: "Nobel Fisika bersama Pierre Curie dan Henri Becquerel" },
      { y: "1911", t: "Nobel Kimia" },
    ],
    sources: [wiki("Marie_Curie")],
    photo: { credit: "Henri Manuel, sekitar 1920-an", license: "Domain publik", url: commons("Marie Curie c. 1920s.jpg") },
  },
  {
    slug: "abraham-lincoln",
    name: "Abraham Lincoln",
    years: "1809–1865",
    field: "Kepemimpinan",
    hook: "Sekolahnya kurang dari setahun.",
    story: [
      "Lincoln lahir di pondok kayu satu ruangan di Kentucky. Sekolah formalnya kurang dari setahun.",
      "Ia kalah dalam pemilihan parlemen pada 1832, lalu gagal menjadi senator dua kali.",
      "Dua tahun setelah kekalahan terakhir, ia terpilih menjadi Presiden Amerika Serikat dan mengeluarkan Proklamasi Emansipasi pada 1863.",
    ],
    mindset: {
      title: "Kalah itu data, bukan vonis",
      body: "Jangan hitung berapa kali jatuh. Hitung apa yang kamu bawa saat bangun.",
    },
    actions: ["Ingat satu kegagalanmu dalam setahun terakhir.", "Tulis dua hal yang kamu pelajari darinya.", "Coba lagi dalam ukuran yang lebih kecil minggu ini."],
    timeline: [
      { y: "1809", t: "Lahir di Kentucky" },
      { y: "1832", t: "Kalah dalam pemilihan parlemen Illinois" },
      { y: "1858", t: "Kalah dalam pemilihan senator" },
      { y: "1860", t: "Terpilih menjadi presiden" },
      { y: "1863", t: "Proklamasi Emansipasi dan Pidato Gettysburg" },
    ],
    sources: [wiki("Abraham_Lincoln")],
    photo: { credit: "Alexander Gardner, 1863", license: "Domain publik (Library of Congress)", url: "https://www.loc.gov/pictures/item/2002725260/" },
  },
  {
    slug: "nikola-tesla",
    name: "Nikola Tesla",
    years: "1856–1943",
    field: "Teknologi",
    hook: "Idenya masih dipakai lebih dari seabad kemudian.",
    story: [
      "Tesla lahir di Smiljan, kini wilayah Kroasia. Ia bisa menghitung integral di dalam kepala.",
      "Pada 1884, ia pindah ke New York dan sempat bekerja untuk Thomas Edison.",
      "Empat tahun kemudian, ia mematenkan motor induksi. Kini namanya menjadi satuan internasional: tesla.",
    ],
    mindset: {
      title: "Selesaikan dulu di kepala",
      body: "Bayangkan cara kerjanya sampai rinci sebelum menyentuh alat.",
    },
    actions: ["Pilih satu ide yang ingin kamu buat.", "Gambar alurnya di kertas, tanpa membuka laptop.", "Temukan satu bagian yang paling mungkin gagal."],
    timeline: [
      { y: "1856", t: "Lahir di Smiljan" },
      { y: "1884", t: "Pindah ke New York" },
      { y: "1888", t: "Mematenkan motor induksi" },
      { y: "1893", t: "Ikut dalam Pameran Dunia Chicago bersama Westinghouse" },
      { y: "1960", t: "Namanya menjadi satuan internasional" },
    ],
    sources: [wiki("Nikola_Tesla")],
    photo: { credit: "Napoleon Sarony, sekitar 1890", license: "Domain publik", url: commons("Tesla circa 1890.jpeg") },
  },
  {
    slug: "florence-nightingale",
    name: "Florence Nightingale",
    years: "1820–1910",
    field: "Sains",
    hook: "Ia mengubah kebijakan dengan grafik.",
    story: [
      "Pada 1854, Nightingale tiba di rumah sakit militer Scutari bersama 38 perawat.",
      "Musim dingin itu, 4.077 tentara meninggal. Korban penyakit sepuluh kali lebih banyak daripada korban luka.",
      "Ia mengubah angka itu menjadi diagram yang mudah dipahami para pembuat keputusan.",
    ],
    mindset: {
      title: "Ubah kepedulian menjadi bukti",
      body: "Rasa iba saja tidak cukup. Data yang rapi sulit ditolak.",
    },
    actions: ["Pilih satu masalah di sekitarmu.", "Catat angkanya selama tiga hari.", "Tunjukkan catatan itu kepada satu orang yang bisa membantu."],
    timeline: [
      { y: "1820", t: "Lahir di Firenze" },
      { y: "1854", t: "Tiba di Scutari saat Perang Krimea" },
      { y: "1859", t: "Perempuan pertama di Royal Statistical Society" },
      { y: "1860", t: "Mendirikan sekolah perawat di St Thomas’ Hospital" },
    ],
    sources: [wiki("Florence_Nightingale")],
    photo: { credit: "Henry Lenthall, sekitar 1856", license: "Domain publik (Library of Congress)", url: "https://www.loc.gov/pictures/item/2018653939/" },
  },
  {
    slug: "leonardo-da-vinci",
    name: "Leonardo da Vinci",
    years: "1452–1519",
    field: "Seni & Desain",
    hook: "Ia mencatat sekitar 13.000 halaman.",
    story: [
      "Leonardo lahir di Vinci pada 1452. Sekitar usia 14 tahun, ia masuk bengkel seniman Verrocchio.",
      "Ia melukis, membedah tubuh manusia, merancang mesin, dan mengamati burung.",
      "Semuanya ia catat dalam sekitar 13.000 halaman, kebanyakan dengan tulisan terbalik.",
    ],
    mindset: {
      title: "Rasa ingin tahu yang dicatat",
      body: "Banyak orang penasaran, sedikit yang mencatatnya.",
    },
    actions: ["Siapkan satu catatan khusus, di kertas atau HP.", "Tulis tiga pertanyaan tentang hal yang kamu lihat hari ini.", "Cari jawaban salah satunya sebelum tidur."],
    timeline: [
      { y: "1452", t: "Lahir di Vinci, Toskana" },
      { y: "± 1466", t: "Masuk bengkel Verrocchio" },
      { y: "± 1503", t: "Mulai melukis Mona Lisa" },
      { y: "1519", t: "Wafat di Amboise, Prancis" },
    ],
    sources: [wiki("Leonardo_da_Vinci")],
    photo: { credit: "Gambar yang diduga potret diri Leonardo", license: "Domain publik", url: commons("Leonardo da Vinci - presumed self-portrait - WGA12798.jpg") },
  },
];

export const portrait = (slug: string) => `/tokoh/${slug}.webp`;
export const getFigure = (slug: string) => figures.find((f) => f.slug === slug);
