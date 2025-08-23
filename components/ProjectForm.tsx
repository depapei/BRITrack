"use client";
import { useState } from "react";

export default function ProjectForm({ onCreated }: { onCreated?: () => void }) {
  const [form, setForm] = useState({
    name: "",
    description: "",
    start_date: "",
    end_date: "",
    owner_id: 1,
  });

  async function submit(e: any) {
    e.preventDefault();
    const r = await fetch("/api/projects", {
      method: "POST",
      headers: {
        "Content-Type": "application/json", // ✅ penting biar API bisa parsing JSON
      },
      body: JSON.stringify(form),
    });
    if (r.ok) {
      onCreated?.(); // ✅ ini yang memanggil load() di Dashboard
      setForm({
        name: "",
        description: "",
        start_date: "",
        end_date: "",
        owner_id: 1,
      });
    } else {
      console.error("Gagal menyimpan proyek");
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {/* Input fields tetap sama */}
      <div>
        <label className="text-sm text-gray-600">Nama Proyek</label>
        <input
          className="w-full border rounded-lg p-2 mt-1 focus:outline-none focus:ring-2 focus:ring-[#00529C]/60"
          placeholder="Masukkan nama proyek"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
      </div>
      <div>
        <label className="text-sm text-gray-600">Deskripsi</label>
        <textarea
          className="w-full border rounded-lg p-2 mt-1 focus:outline-none focus:ring-2 focus:ring-[#00529C]/60"
          placeholder="Tuliskan deskripsi proyek"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm text-gray-600">Tanggal Mulai</label>
          <input
            className="w-full border rounded-lg p-2 mt-1 focus:outline-none focus:ring-2 focus:ring-[#00529C]/60"
            type="date"
            value={form.start_date}
            onChange={(e) => setForm({ ...form, start_date: e.target.value })}
          />
        </div>
        <div>
          <label className="text-sm text-gray-600">Tanggal Selesai</label>
          <input
            className="w-full border rounded-lg p-2 mt-1 focus:outline-none focus:ring-2 focus:ring-[#00529C]/60"
            type="date"
            value={form.end_date}
            onChange={(e) => setForm({ ...form, end_date: e.target.value })}
          />
        </div>
      </div>
      <button
        className="w-full py-2.5 bg-[#00529C] text-white font-medium rounded-xl 
        hover:bg-[#003d73] hover:shadow-md transition-all duration-200"
      >
        Simpan Proyek
      </button>
    </form>
  );
}
