"use client";

import { useState } from "react";
import { addWaitlist, isEmail } from "@/lib/store";

export default function WaitlistForm() {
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
    <form onSubmit={submit} noValidate style={{ display: "grid", gap: 12, width: "100%", maxWidth: 560 }}>
      <div className="search">
        <label style={{ flex: 1, display: "flex", minWidth: 0 }}>
          <span className="sr">Email</span>
          <input type="email" placeholder="nama@email.com" value={email} onChange={(e) => { setEmail(e.target.value); setState("idle"); }} aria-invalid={state === "err"} />
        </label>
        <button type="submit" style={{ width: "auto", padding: "0 4px", fontWeight: 500, fontSize: 14 }}>Daftar</button>
      </div>
      <div style={{ minHeight: 30 }} aria-live="polite">
        {state === "err" && <span className="err">Email belum valid. Contoh: nama@email.com</span>}
        {state === "ok" && <span className="ok">Siap! Kamu akan dikabari saat volume baru terbit.</span>}
      </div>
    </form>
  );
}
