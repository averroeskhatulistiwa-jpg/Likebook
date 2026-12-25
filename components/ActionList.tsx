"use client";

import { useState } from "react";

/** Daftar langkah kecil yang bisa dicentang. Kalau semua selesai, muncul cap. */
export default function ActionList({ tasks }: { tasks: string[] }) {
  const [done, setDone] = useState<boolean[]>(tasks.map(() => false));
  const n = done.filter(Boolean).length;
  return (
    <div>
      {tasks.map((t, i) => (
        <button key={t} type="button" className={`task ${done[i] ? "done" : ""}`} aria-pressed={done[i]} onClick={() => setDone(done.map((x, j) => (j === i ? !x : x)))}>
          <span className="box" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m5 12.500 4.500 4.500L19 7.500" /></svg></span>
          <span><span className="t">{t}</span></span>
        </button>
      ))}
      <div style={{ minHeight: 76, display: "flex", alignItems: "center" }} aria-live="polite">
        {n === tasks.length ? <span className="stamp">Kamu sudah mulai!</span> : <span className="muted">{n} dari {tasks.length} selesai</span>}
      </div>
    </div>
  );
}
