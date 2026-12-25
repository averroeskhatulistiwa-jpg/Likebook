import ActionList from "@/components/ActionList";

// "Bagian Aksi" mini: contoh rasanya menyelesaikan tugas kecil di akhir buku.
export default function Tasks() {
  return <ActionList tasks={["Tulis satu mimpi besarmu di catatan HP.", "Pilih satu tokoh yang ingin kamu pelajari.", "Sisihkan 10 menit besok untuk membaca."]} />;
}
