// Service worker likebook: membuat rak buku & layar baca tetap terbuka tanpa internet.
// Hanya mengurus halaman baca. Toko, checkout, dan dashboard selalu langsung ke internet.
const APLIKASI = "lb-aplikasi-v1"; // halaman + skrip + gaya + font
const RAK = "/perpustakaan";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n.startsWith("lb-aplikasi-") && n !== APLIKASI) await caches.delete(n);
  await self.clients.claim();
})()));

const milikBaca = (jalur) => jalur === RAK || jalur.startsWith("/baca/");

// Cari alamat skrip, gaya, dan font di dalam teks HTML/CSS.
function cariAset(teks, dasar) {
  const hasil = new Set();
  for (const m of teks.matchAll(/(?:\/_next\/)?static\/[\w\-./~%[\]()]+?\.(?:js|css|woff2)/g)) {
    hasil.add(m[0].startsWith("/") ? m[0] : `/_next/${m[0]}`);
  }
  for (const m of teks.matchAll(/url\(["']?([^"')]+\.woff2)["']?\)/g)) hasil.add(new URL(m[1], dasar).pathname);
  return hasil;
}

async function simpanAplikasi(halaman) {
  const c = await caches.open(APLIKASI);
  const aset = new Set();
  const dokumen = await Promise.all(halaman.map(async (h) => {
    const r = await fetch(h, { cache: "no-store" });
    if (!r.ok) throw new Error(h);
    for (const a of cariAset(await r.clone().text(), r.url)) aset.add(a);
    return [h, r];
  }));
  const simpan = async (a) => {
    let r = await c.match(a);
    if (!r) {
      r = await fetch(a);
      if (!r.ok) throw new Error(a);
      await c.put(a, r.clone());
    }
    return r;
  };
  const gaya = await Promise.all([...aset].map(async (a) => {
    const r = await simpan(a);
    return a.endsWith(".css") ? cariAset(await r.clone().text(), new URL(a, self.location.origin)) : [];
  }));
  await Promise.all(gaya.flatMap((g) => [...g]).map(simpan));
  // Halaman ditulis terakhir: yang lama tetap utuh kalau unduhan terputus.
  await Promise.all(dokumen.map(([h, r]) => c.put(h, r)));
}

self.addEventListener("message", (e) => {
  if (e.data?.jenis !== "simpan-aplikasi") return;
  const lapor = e.ports[0];
  e.waitUntil(simpanAplikasi(e.data.halaman).then(
    () => lapor.postMessage({ ok: true }),
    () => lapor.postMessage({ ok: false }),
  ));
});

self.addEventListener("fetch", (e) => {
  const { request } = e;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    if (url.pathname.startsWith("/dashboard")) return;
    e.respondWith(bukaHalaman(request, url));
  } else if (url.pathname.startsWith("/_next/static/")) {
    e.respondWith(dariCacheDulu(request, e));
  } else if (url.pathname.startsWith("/buku/")) {
    e.respondWith(caches.match(request, { ignoreVary: true }).then((r) => r ?? fetch(request)));
  } else if (url.pathname.startsWith("/cover-")) {
    // Sampul bisa diganti kapan saja, jadi utamakan yang terbaru.
    e.respondWith(fetch(request).catch(async (galat) => (await caches.match(request, { ignoreVary: true })) ?? Promise.reject(galat)));
  }
});

async function bukaHalaman(request, url) {
  try {
    const r = await fetch(request);
    // Simpan versi terbaru hanya kalau halaman ini memang sudah diunduh.
    if (r.ok && milikBaca(url.pathname)) {
      const c = await caches.open(APLIKASI);
      if (await c.match(url.pathname)) await c.put(url.pathname, r.clone());
    }
    return r;
  } catch (galat) {
    const c = await caches.open(APLIKASI);
    const tersimpan = milikBaca(url.pathname) && (await c.match(url.pathname));
    if (tersimpan) return tersimpan;
    if (await c.match(RAK)) return Response.redirect(RAK, 302); // halaman lain saat offline: antar ke rak
    throw galat;
  }
}

// Berkas /_next/static tidak pernah berubah isi (namanya yang ganti), jadi aman diambil dari cache.
async function dariCacheDulu(request, e) {
  const ada = await caches.match(request, { ignoreVary: true });
  if (ada) return ada;
  const r = await fetch(request);
  if (r.ok && (await caches.has(APLIKASI))) {
    const salinan = r.clone();
    e.waitUntil(caches.open(APLIKASI).then((c) => c.put(request, salinan)));
  }
  return r;
}
