"use client";
import { useEffect, useState } from "react";
import { FilePlus } from "lucide-react";

export default function TaskForm({ onCreated }: { onCreated?: () => void }) {
  const [projects, setProjects] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [form, setForm] = useState({
    projectId: 0, // Updated from project_id
    title: "",
    description: "",
    status: "TODO",
    startDate: "", // Updated from start_date
    dueDate: "", // Updated from due_date
    assigneeId: "", // Updated from assignee_id
  });

  useEffect(() => {
    fetch("/api/projects")
      .then((r) => r.json())
      .then(setProjects);

    fetch("/api/users") // Ensure this endpoint exists
      .then((r) => r.json())
      .then(setUsers);
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      ...form,
      projectId: Number(form.projectId),
      assigneeId: form.assigneeId ? Number(form.assigneeId) : undefined,
    };
    const r = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (r.ok) onCreated?.();
    else console.error("Failed to create task:", await r.json());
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

      {/* Tanggal */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block font-medium mb-1">Tanggal Mulai</label>
          <input
            className="w-full border border-blue-900 rounded-lg p-3"
            type="date"
            value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
          />
        </div>
        <div>
          <label className="block font-medium mb-1">Tanggal Selesai</label>
          <input
            className="w-full border border-blue-900 rounded-lg p-3"
            type="date"
            value={form.dueDate}
            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
          />
        </div>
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
      <div>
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
      </div>

      <button
        type="submit"
        className="w-full py-3 bg-blue-700 text-white font-semibold rounded-lg hover:bg-blue-800 transition"
      >
        Simpan Tugas
      </button>
    </form>
  );
}
