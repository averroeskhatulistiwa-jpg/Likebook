// Memasang rekaman narator satu bab GRATIS (repo ini publik, bab berbayar jangan dipasang dengan cara ini).
// Tiap kalimat yang diucapkan dicocokkan dengan kalimat di layar baca, supaya teks menyala tepat saat dibacakan.
//
//   node scripts/pasang-rekaman.mjs /lokasi/folder prolog      (folder berisi prolog.mp3 dan prolog.json)
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { rekaman } from "../lib/rekaman.ts";
import { naskahSuara } from "../lib/suara.ts";

const SLUG = "think-different-steve-jobs";
const [, , folder, id] = process.argv;
if (!folder || !id) { console.error("Pakai: node scripts/pasang-rekaman.mjs /lokasi/folder prolog"); process.exit(1); }

const akar = new URL("..", import.meta.url);
const bab = JSON.parse(readFileSync(new URL(`content/buku/${SLUG}.${id}.json`, akar), "utf8"));
const suara = JSON.parse(readFileSync(`${folder}/${id}.json`, "utf8"));
const buku = naskahSuara(bab);

// Narator berkata "dengarkan" di tempat buku menulis "baca".
const kata = (s) => s.toLowerCase().replace(/mendengarkan/g, "membaca").replace(/dengarkan/g, "baca").match(/[\p{L}\p{N}]+/gu) ?? [];
const nilai = (ucap, teks) => {
  const u = kata(ucap);
  const sisa = kata(teks);
  const sama = u.filter((x) => { const i = sisa.indexOf(x); if (i >= 0) sisa.splice(i, 1); return i >= 0; }).length;
  return sama - u.length / 2; // positif kalau lebih dari separuh katanya sama
};

// Cari pasangan terbaik untuk seluruh bab sekaligus. Urutannya tidak boleh mundur.
const N = suara.kalimat.length;
const M = buku.length;
const skor = Array.from({ length: N + 1 }, () => Array(M + 1).fill(0));
for (let i = N - 1; i >= 0; i--) {
  for (let j = M - 1; j >= 0; j--) {
    skor[i][j] = Math.max(skor[i][j + 1], skor[i + 1][j], nilai(suara.kalimat[i][1], buku[j].teks) + skor[i + 1][j]);
  }
}
const pasangan = Array(N).fill(null);
for (let i = 0, j = 0; i < N && j < M;) {
  if (skor[i][j] === skor[i][j + 1]) j++;
  else if (skor[i][j] === skor[i + 1][j]) i++;
  else pasangan[i++] = j;
}

// Kalimat pengantar yang tidak ada di buku ikut menyalakan kalimat sesudahnya.
const kunci = pasangan.map((j, i) => j ?? pasangan.slice(i).find((x) => x !== null) ?? null);
const kalimat = suara.kalimat.map(([m, t], i) => (kunci[i] === null ? [m, t] : [m, t, buku[kunci[i]].kunci]));

const r = rekaman[SLUG]?.[id];
const tujuan = (alamat) => new URL(`public${alamat}`, akar);
copyFileSync(`${folder}/${id}.mp3`, tujuan(r.mp3));
writeFileSync(tujuan(r.waktu), `{"detik":${suara.detik},"kalimat":[\n${kalimat.map((k) => JSON.stringify(k)).join(",\n")}\n]}\n`);

const daftar = (judul, isi) => console.log(`\n${judul}: ${isi.length || "tidak ada"}${isi.map((x) => `\n- ${x}`).join("")}`);
console.log(`OK: ${N} kalimat suara, ${new Set(pasangan.filter((x) => x !== null)).size} dari ${M} kalimat buku ada suaranya.`);
daftar("Kalimat buku yang tidak diucapkan", buku.filter((_, j) => !pasangan.includes(j)).map((p) => p.teks.trim()));
daftar("Kalimat suara yang tidak ada di buku", suara.kalimat.filter((_, i) => pasangan[i] === null).map(([, t]) => t));
if (r.detik !== suara.detik) { console.error(`\nUbah detik ${r.detik} jadi ${suara.detik} di lib/rekaman.ts`); process.exitCode = 1; }
