"use client";

import { useState } from "react";
import { paid } from "@/lib/analytics";
import { saveEmails, type EmailDraft } from "@/lib/store";
import { useStoreData } from "@/lib/useStore";
import { Badge, Empty, Head, Panel } from "@/components/dash/ui";

const AUD = { semua: "Semua (pembeli + waitlist)", pembeli: "Pembeli saja", waitlist: "Waitlist saja" } as const;

export default function DashEmail() {
  const { emails, orders, waitlist, ready } = useStoreData();
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("Halo {nama},\n\n");
  const [audience, setAudience] = useState<EmailDraft["audience"]>("semua");
  const [msg, setMsg] = useState("");

  const buyers = new Set(paid(orders).map((o) => o.email));
  const count = audience === "pembeli" ? buyers.size : audience === "waitlist" ? waitlist.length : new Set([...buyers, ...waitlist]).size;

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (subject.trim().length < 3) return setMsg("Tulis judul email dulu.");
    saveEmails([{ id: Date.now().toString(36), subject: subject.trim(), body, audience, at: new Date().toISOString() }, ...emails]);
    setMsg("Draf tersimpan.");
    setSubject("");
    setBody("Halo {nama},\n\n");
  }

  if (!ready) return null;
  return (
    <>
      <Head title="Email" sub="Tulis kabar rilis atau promo untuk audiensmu." />
      <div className="card bg-kuning" style={{ padding: "12px 16px", fontSize: 13, borderColor: "var(--ink)" }}>
        Mode demo: email belum benar-benar terkirim. Tombol kirim aktif setelah layanan email (Resend) disambungkan.
      </div>
      <div className="two">
        <Panel title="Tulis email">
          <form onSubmit={save} style={{ display: "grid", gap: 12 }}>
            <label className="field">Kirim ke
              <select className="input" value={audience} onChange={(e) => setAudience(e.target.value as EmailDraft["audience"])}>
                {Object.entries(AUD).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <span style={{ fontSize: 12 }}>{count.toLocaleString("id-ID")} penerima</span>
            <label className="field">Judul
              <input className="input" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Vol. 02 sudah rilis!" />
            </label>
            <label className="field">Isi
              <textarea className="input" value={body} onChange={(e) => setBody(e.target.value)} />
            </label>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button className="btn btn-primary">Simpan draf</button>
              <button type="button" className="btn" disabled title="Aktif setelah Resend disambungkan">Kirim</button>
            </div>
            {msg && <span className="ok" style={{ justifySelf: "start" }}>{msg}</span>}
          </form>
        </Panel>
        <Panel title="Pratinjau">
          <div style={{ background: "#fff", color: "#111", borderRadius: 14, padding: 20, fontSize: 14, minHeight: 240 }}>
            <div style={{ fontSize: 12, opacity: 0.7 }}>Dari: likebook</div>
            <div className="ys" style={{ fontSize: 22, margin: "8px 0 12px" }}>{subject || "Judul email"}</div>
            <div style={{ whiteSpace: "pre-wrap" }}>{body.replaceAll("{nama}", "Rizky")}</div>
          </div>
        </Panel>
      </div>
      <Panel title="Draf tersimpan">
        {emails.length ? (
          <div className="tbl-wrap">
            <table className="table">
              <thead><tr><th>Judul</th><th>Untuk</th><th>Dibuat</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {emails.map((m) => (
                  <tr key={m.id}>
                    <td>{m.subject}</td><td>{AUD[m.audience]}</td><td>{new Date(m.at).toLocaleDateString("id-ID", { dateStyle: "medium" })}</td>
                    <td><Badge tone="wait">draf</Badge></td>
                    <td><button className="btn" style={{ minHeight: 34, padding: "0 12px", fontSize: 13 }} onClick={() => saveEmails(emails.filter((x) => x.id !== m.id))}>Hapus</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <Empty text="Belum ada draf." />}
      </Panel>
    </>
  );
}
