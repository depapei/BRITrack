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
      body: JSON.stringify(form),
    });
    if (r.ok) {
      onCreated?.();
      setForm({
        name: "",
        description: "",
        start_date: "",
        end_date: "",
        owner_id: 1,
      });
    }
  }
  return (
    <form onSubmit={submit} className="space-y-2 bg-white p-4 rounded border">
      <h3 className="font-semibold">Buat Proyek</h3>
      <input
        className="w-full border p-2 rounded"
        placeholder="Nama Proyek"
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
      />
      <textarea
        className="w-full border p-2 rounded"
        placeholder="Deskripsi"
        value={form.description}
        onChange={(e) => setForm({ ...form, description: e.target.value })}
      />
      <div className="grid grid-cols-2 gap-2">
        <input
          className="border p-2 rounded"
          type="date"
          value={form.start_date}
          onChange={(e) => setForm({ ...form, start_date: e.target.value })}
        />
        <input
          className="border p-2 rounded"
          type="date"
          value={form.end_date}
          onChange={(e) => setForm({ ...form, end_date: e.target.value })}
        />
      </div>
      <button className="px-3 py-2 bg-blue-600 text-white rounded">
        Simpan
      </button>
    </form>
  );
}
