"use client";
import { useEffect, useState } from "react";
import { FilePlus } from "lucide-react";

export default function TaskForm({ onCreated }: { onCreated?: () => void }) {
  const [projects, setProjects] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [form, setForm] = useState({
    projectId: 0,
    title: "",
    description: "",
    status: "TODO",
    estStart: "",
    estEnd: "",
    estDuration: 0,
    assigneeId: "",
  });

  useEffect(() => {
    fetch("/api/projects").then((r) => r.json()).then(setProjects);
    fetch("/api/users").then((r) => r.json()).then(setUsers);
  }, []);

  // Hitung durasi otomatis setiap kali estStart atau estEnd berubah
  useEffect(() => {
    if (form.estStart && form.estEnd) {
      const start = new Date(form.estStart);
      const end = new Date(form.estEnd);
      if (end > start) {
        const minutes = Math.floor(
          (end.getTime() - start.getTime()) / (1000 * 60)
        );
        setForm((prev) => ({ ...prev, estDuration: minutes }));
      } else {
        setForm((prev) => ({ ...prev, estDuration: 0 }));
      }
    }
  }, [form.estStart, form.estEnd]);

  async function submit(e: React.FormEvent) {
  e.preventDefault();

  try {
    const payload = {
      projectId: Number(form.projectId),
      title: form.title,
      description: form.description || undefined,
      status: form.status,
      startDate: form.estStart ? new Date(form.estStart) : undefined,
      dueDate: form.estEnd ? new Date(form.estEnd) : undefined,
      estDuration: form.estDuration || null,
      assigneeId: form.assigneeId ? Number(form.assigneeId) : null,
    };

    const r = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!r.ok) {
      const err = await r.json().catch(() => ({}));
      console.error("Failed to create task:", err);
      return;
    }

    // Reset form setelah berhasil
    setForm({
      projectId: 0,
      title: "",
      description: "",
      status: "TODO",
      estStart: "",
      estEnd: "",
      estDuration: 0,
      assigneeId: "",
    });

    onCreated?.();
  } catch (err) {
    console.error("Submit error:", err);
  }
}


  return (
    <form
      onSubmit={submit}
      className="bg-white shadow rounded-2xl p-6 space-y-4"
    >
      <h2 className="text-xl font-bold flex items-center gap-2">
        <FilePlus className="w-6 h-6 text-blue-700" />
        Buat Tugas Baru
      </h2>

      {/* Pilih Proyek */}
      <div>
        <label className="block font-medium mb-1">Proyek</label>
        <select
          className="w-full border border-blue-900 rounded-lg p-3"
          value={form.projectId}
          onChange={(e) =>
            setForm({ ...form, projectId: Number(e.target.value) })
          }
        >
          <option value={0}>Pilih Proyek</option>
          {projects.map((p: any) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {/* Judul */}
      <div>
        <label className="block font-medium mb-1">Judul</label>
        <input
          className="w-full border border-blue-900 rounded-lg p-3"
          placeholder="Masukkan judul tugas"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
      </div>

      {/* Deskripsi */}
      <div>
        <label className="block font-medium mb-1">Deskripsi</label>
        <textarea
          className="w-full border border-blue-900 rounded-lg p-3"
          placeholder="Tuliskan deskripsi tugas"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
      </div>

      {/* Estimasi Waktu */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block font-medium mb-1">Estimasi Mulai</label>
          <input
            className="w-full border border-blue-900 rounded-lg p-3"
            type="datetime-local"
            value={form.estStart}
            onChange={(e) => setForm({ ...form, estStart: e.target.value })}
          />
        </div>
        <div>
          <label className="block font-medium mb-1">Estimasi Selesai</label>
          <input
            className="w-full border border-blue-900 rounded-lg p-3"
            type="datetime-local"
            value={form.estEnd}
            onChange={(e) => setForm({ ...form, estEnd: e.target.value })}
          />
        </div>
      </div>

      {/* Estimasi Durasi (auto-calc) */}
      <div>
        <label className="block font-medium mb-1">Estimasi Durasi (menit)</label>
        <input
          className="w-full border border-blue-900 rounded-lg p-3 bg-gray-100"
          type="number"
          value={form.estDuration || ""}
          readOnly
        />
      </div>

      {/* Status */}
      <div>
        <label className="block font-medium mb-1">Status</label>
        <select
          className="w-full border border-blue-900 rounded-lg p-3"
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value })}
        >
          <option value="TODO">To Do</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="DONE">Done</option>
        </select>
      </div>

      {/* Assignee */}
      {/* <div>
        <label className="block font-medium mb-1">Ditugaskan ke</label>
        <select
          className="w-full border border-blue-900 rounded-lg p-3"
          value={form.assigneeId}
          onChange={(e) => setForm({ ...form, assigneeId: e.target.value })}
        >
          <option value="">Pilih User</option>
          {users.map((u: any) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
      </div> */}

      <button
        type="submit"
        className="w-full py-3 bg-blue-700 text-white font-semibold rounded-lg hover:bg-blue-800 transition"
      >
        Simpan Tugas
      </button>
    </form>
  );
}
