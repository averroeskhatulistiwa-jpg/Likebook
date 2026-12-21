"use client";

import { useState } from "react";
import { addWaitlist, isEmail } from "@/lib/store";

export default function WaitlistForm({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "err" | "ok">("idle");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!isEmail(email)) return setState("err");
    addWaitlist(email.trim().toLowerCase());
    setEmail("");
    setState("ok");
  }

  return (
    <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 8, flex: compact ? undefined : "1 1 420px" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <label style={{ flex: 1, minWidth: 220 }}>
          <span className="sr">Email</span>
          <input
            className="input"
            type="email"
            placeholder="nama@email.com"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setState("idle"); }}
            style={{ background: "#111111", color: "#F4ECDC", borderColor: "#111111" }}
          />
        </label>
        <button className="btn" type="submit" style={{ background: "#111111", color: "#F4ECDC", borderColor: "#111111" }}>
          Daftar
        </button>
      </div>
      {state === "err" && <span className="err" role="alert">Email belum valid. Contoh: nama@email.com</span>}
      {state === "ok" && <span className="ok" role="status">Siap! Kamu akan dikabari saat volume baru rilis.</span>}
    </form>
  );
}
