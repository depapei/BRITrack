"use client";
import { useState } from "react";

export default function ProjectForm({ onCreated }: { onCreated?: () => void }) {
  const [form, setForm] = useState({
    name: "",
    description: "",
    startDate: "", // Updated from start_date
    endDate: "", // Updated from end_date
    ownerId: 1, // Updated from owner_id
  });
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      if (response.ok) {
        onCreated?.(); // Refresh the project list
        setForm({
          name: "",
          description: "",
          startDate: "",
          endDate: "",
          ownerId: 1,
        });
      } else {
        const errorData = await response.json();
        const errorMessage =
          errorData.error?.[0] || `HTTP error! status: ${response.status}`;
        console.error("Gagal menyimpan proyek:", errorMessage);
        setError(errorMessage);
      }
    } catch (err: any) {
      console.error("Gagal menyimpan proyek:", err.message);
      setError(err.message || "Gagal menyimpan proyek");
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {/* Input fields */}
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
            value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
          />
        </div>
        <div>
          <label className="text-sm text-gray-600">Tanggal Selesai</label>
          <input
            className="w-full border rounded-lg p-2 mt-1 focus:outline-none focus:ring-2 focus:ring-[#00529C]/60"
            type="date"
            value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
          />
        </div>
      </div>
      <button
        className="w-full py-2.5 bg-[#00529C] text-white font-medium rounded-xl 
        hover:bg-[#003d73] hover:shadow-md transition-all duration-200"
        type="submit"
      >
        Simpan Proyek
      </button>
      {error && <p className="text-red-500 text-sm">{error}</p>}
    </form>
  );
}
