// Kilas Tokoh: bacaan gratis ±3 menit. Setiap fakta di sini punya sumber di daftar `sources`.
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
    hook: "Ia kembali ke perusahaan yang hampir tumbang, lalu mulai dengan membuang.",
    story: [
      "Pada 1971, seorang teman bernama Bill Fernandez memperkenalkan Steve Jobs kepada Steve Wozniak. Lima tahun kemudian, keduanya memulai Apple dari sebuah rumah di Los Altos, California.",
      "Jobs keluar dari Apple pada 1985, lalu kembali pada 1997 ketika perusahaan itu sedang goyah. Langkah pertamanya bukan menambah produk baru. Ia memangkas sekitar 70% lini produk hingga tersisa empat.",
      "Fokus itu membuka jalan bagi produk-produk berikutnya, termasuk iPhone yang diperkenalkan pada 2007.",
    ],
    mindset: {
      title: "Fokus berarti berani berkata tidak",
      body: "Kebanyakan orang mengira fokus adalah mengerjakan sesuatu dengan lebih keras. Bagi Jobs, fokus adalah memilih apa yang tidak dikerjakan. Dengan empat produk saja, setiap orang di perusahaan tahu apa yang paling penting.",
    },
    actions: ["Tulis semua hal yang sedang kamu kerjakan.", "Lingkari dua yang paling penting.", "Tunda satu hal lain minggu ini, tanpa rasa bersalah."],
    timeline: [
      { y: "1971", t: "Diperkenalkan kepada Steve Wozniak oleh Bill Fernandez" },
      { y: "1976", t: "Memulai Apple di Los Altos" },
      { y: "1985", t: "Keluar dari Apple dan mendirikan NeXT" },
      { y: "1997", t: "Kembali ke Apple dan memangkas lini produk" },
      { y: "2007", t: "Memperkenalkan iPhone" },
    ],
    sources: [wiki("Steve_Jobs"), { label: "Catatan cek fakta likebook Vol. 01", url: "/tentang#klimaks" }],
    photo: { credit: "Bernard Gotfryd", license: "Domain publik (Library of Congress)", url: "https://commons.wikimedia.org/wiki/Category:Steve_Jobs" },
    product: "think-different-steve-jobs",
  },
  {
    slug: "kartini",
    name: "R.A. Kartini",
    years: "1879–1904",
    field: "Tokoh Indonesia",
    hook: "Ruang geraknya dibatasi tembok rumah. Pikirannya menyeberangi lautan lewat surat.",
    story: [
      "Kartini lahir di Mayong, Jepara, pada 21 April 1879. Ia sempat belajar di sekolah Belanda, lalu harus menjalani masa pingitan seperti gadis bangsawan Jawa pada zamannya.",
      "Karena fasih berbahasa Belanda, ia menulis surat kepada sahabat-sahabat pena di Eropa. Isinya tajam: tentang pendidikan, kebebasan, dan nasib perempuan di Jawa.",
      "Setelah menikah dan pindah ke Rembang, ia membuka sekolah untuk perempuan di kompleks kantor kabupaten. Kartini wafat pada usia 25 tahun, empat hari setelah melahirkan. Tujuh tahun kemudian surat-suratnya diterbitkan, dan sekolah-sekolah Kartini mulai bermunculan.",
    ],
    mindset: {
      title: "Mulai dari alat yang ada di tangan",
      body: "Kartini tidak menunggu bebas untuk mulai bersuara. Yang ia punya hanya pena, bahasa, dan waktu. Ia memakai ketiganya sampai habis. Keterbatasan mengubah caranya bergerak, bukan arah tujuannya.",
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
    hook: "Satu ton bijih, sepersepuluh gram hasil. Ia tetap menganggapnya sepadan.",
    story: [
      "Marie Curie lahir di Warsawa pada 1867. Karena kesempatan kuliah bagi perempuan tertutup di sana, ia belajar di “Universitas Terbang”, kampus rahasia yang menerima perempuan, sambil bekerja sebagai guru privat.",
      "Akhir 1891 ia berangkat ke Prancis. Pada 1898, bersama suaminya, Pierre, ia mengumumkan dua unsur baru: polonium, yang dinamai dari tanah kelahirannya, dan radium.",
      "Membuktikannya butuh kerja yang nyaris tidak masuk akal. Dari satu ton bijih uraninit, hanya sepersepuluh gram radium klorida yang berhasil dipisahkan pada 1902. Ia kemudian menerima Nobel Fisika (1903) dan Nobel Kimia (1911), dan sengaja tidak mematenkan cara memurnikan radium.",
    ],
    mindset: {
      title: "Tekun pada proses yang tidak terlihat",
      body: "Hasil besar sering lahir dari pekerjaan yang membosankan dan tidak ditonton siapa pun. Curie mengolah berton-ton bahan demi sesuatu yang bahkan sulit dilihat mata. Ia percaya pada prosesnya, lalu mengulanginya.",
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
    hook: "Total sekolah formalnya kurang dari setahun. Selebihnya ia pinjam dari buku.",
    story: [
      "Lincoln lahir di sebuah pondok kayu satu ruangan di Kentucky pada 1809. Sampai usia 15 tahun, total sekolah formalnya kurang dari 12 bulan. Selebihnya ia belajar sendiri.",
      "Jalan politiknya penuh kekalahan. Ia kalah dalam pemilihan parlemen Illinois pada 1832, gagal menjadi senator pada 1854, dan gagal lagi pada 1858.",
      "Dua tahun setelah kekalahan terakhir itu, ia terpilih menjadi Presiden Amerika Serikat. Pada 1 Januari 1863 ia mengeluarkan Proklamasi Emansipasi, langkah penting menuju berakhirnya perbudakan di negaranya.",
    ],
    mindset: {
      title: "Kalah itu data, bukan vonis",
      body: "Setiap kekalahan membuat Lincoln lebih dikenal, lebih terlatih berbicara, dan lebih jelas tentang apa yang ia perjuangkan. Ia tidak menghitung berapa kali jatuh. Ia menghitung apa yang ia bawa saat bangun.",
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
    photo: { credit: "Alexander Gardner, 1863", license: "Domain publik", url: commons("Abraham Lincoln O-77 matte collodion print.jpg") },
  },
  {
    slug: "nikola-tesla",
    name: "Nikola Tesla",
    years: "1856–1943",
    field: "Teknologi",
    hook: "Ia merancang motor listrik yang idenya masih dipakai lebih dari seabad kemudian.",
    story: [
      "Tesla lahir pada 1856 di Smiljan, yang kini masuk wilayah Kroasia. Ia dikenal mampu menghitung integral di dalam kepala.",
      "Pada Juni 1884 ia pindah ke New York dan langsung bekerja di bengkel mesin milik Thomas Edison. Ia tidak lama di sana, karena punya gagasan sendiri tentang arus bolak-balik.",
      "Motor induksinya dipatenkan pada Mei 1888, lalu dilisensikan kepada George Westinghouse. Pada 1960, namanya diabadikan sebagai satuan internasional untuk kerapatan fluks magnet: tesla.",
    ],
    mindset: {
      title: "Selesaikan dulu di kepala",
      body: "Sebelum menyentuh alat, bayangkan cara kerjanya sampai rinci: mana yang berputar, mana yang macet, mana yang panas. Berpikir jernih di awal menghemat banyak percobaan yang tidak perlu.",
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
    hook: "Ia merawat tentara dengan lampu di tangan, lalu mengubah kebijakan dengan grafik.",
    story: [
      "Pada November 1854, Nightingale tiba di rumah sakit militer Scutari bersama 38 perawat sukarelawan. Bangunannya penuh sesak, saluran airnya rusak, dan udaranya pengap.",
      "Pada musim dingin pertamanya di sana, 4.077 tentara meninggal. Yang mengejutkan, korban penyakit seperti tifus dan kolera sepuluh kali lebih banyak daripada korban luka perang.",
      "Ia mengumpulkan angka-angka itu dan menyajikannya dalam diagram yang mudah dipahami para pembuat keputusan. Pada 1859 ia menjadi perempuan pertama yang diterima di Royal Statistical Society, dan setahun kemudian mendirikan sekolah perawat di London.",
    ],
    mindset: {
      title: "Ubah kepedulian menjadi bukti",
      body: "Rasa iba saja tidak menggerakkan birokrasi. Nightingale mencatat, menghitung, lalu menggambar datanya agar orang yang sibuk pun paham dalam sekali lihat. Data yang rapi membuat kebaikan sulit ditolak.",
    },
    actions: ["Pilih satu masalah di sekitarmu.", "Catat angkanya selama tiga hari.", "Tunjukkan catatan itu kepada satu orang yang bisa membantu."],
    timeline: [
      { y: "1820", t: "Lahir di Firenze" },
      { y: "1854", t: "Tiba di Scutari saat Perang Krimea" },
      { y: "1859", t: "Perempuan pertama di Royal Statistical Society" },
      { y: "1860", t: "Mendirikan sekolah perawat di St Thomas’ Hospital" },
    ],
    sources: [wiki("Florence_Nightingale")],
    photo: { credit: "Henry Hering, sekitar 1858", license: "Domain publik", url: commons("Florence Nightingale (H Hering NPG x82368).jpg") },
  },
  {
    slug: "leonardo-da-vinci",
    name: "Leonardo da Vinci",
    years: "1452–1519",
    field: "Seni & Desain",
    hook: "Ia meninggalkan sekitar 13.000 halaman catatan. Hampir semuanya berisi pertanyaan.",
    story: [
      "Leonardo lahir di Vinci, Toskana, pada 1452. Sekitar usia 14 tahun ia masuk bengkel seniman Andrea del Verrocchio dan berlatih di sana selama tujuh tahun.",
      "Ia tidak berhenti di lukisan. Ia membedah tubuh manusia di rumah sakit untuk memahami otot, merancang mesin, dan mengamati air, burung, serta cahaya.",
      "Semua itu ia tuang ke dalam catatan yang jumlahnya mencapai sekitar 13.000 halaman, kebanyakan ditulis terbalik seperti bayangan cermin. Mona Lisa ia mulai sekitar 1503 dan terus ia sempurnakan bertahun-tahun.",
    ],
    mindset: {
      title: "Rasa ingin tahu yang dicatat",
      body: "Banyak orang penasaran, sedikit yang mencatatnya. Leonardo menggambar apa yang ia lihat sampai ia benar-benar paham. Catatan membuat rasa ingin tahu berubah menjadi pengetahuan yang bisa dipakai lagi.",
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
