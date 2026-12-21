"use client";

import { useState } from "react";

const TASKS = [
  "Tulis satu mimpi besarmu di catatan HP.",
  "Pilih satu tokoh yang ingin kamu pelajari.",
  "Sisihkan 10 menit besok untuk membaca.",
];

// "Bagian Aksi" mini: centang 3 tugas kecil, dapat cap "Kamu sudah mulai!".
export default function Tasks() {
  const [done, setDone] = useState<boolean[]>(TASKS.map(() => false));
  const all = done.every(Boolean);
  return (
    <div style={{ display: "grid", gap: 12 }}>
      {TASKS.map((t, i) => (
        <button key={t} type="button" className={`task ${done[i] ? "done" : ""}`} aria-pressed={done[i]}
          onClick={() => setDone(done.map((d, j) => (j === i ? !d : d)))}>
          <span className="box" aria-hidden="true">{done[i] ? "✓" : ""}</span>
          <span style={{ textAlign: "left" }}>{t}</span>
        </button>
      ))}
      <div style={{ minHeight: 64, display: "flex", alignItems: "center" }} aria-live="polite">
        {all ? <span className="stamp">Kamu sudah mulai!</span> : <span style={{ fontSize: 13 }}>{done.filter(Boolean).length}/3 selesai</span>}
      </div>
    </div>
  );
}
