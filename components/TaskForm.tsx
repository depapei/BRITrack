"use client";
import { useEffect, useState } from "react";

export default function TaskForm({ onCreated }: { onCreated?: () => void }) {
  const [projects, setProjects] = useState<any[]>([]);
  const [form, setForm] = useState({
    project_id: 0,
    title: "",
    description: "",
    status: "TODO",
    start_date: "",
    due_date: "",
    assignee_id: "",
  });

  useEffect(() => {
    fetch("/api/projects")
      .then((r) => r.json())
      .then(setProjects);
  }, []);

  async function submit(e: any) {
    e.preventDefault();
    const r = await fetch("/api/tasks", {
      method: "POST",
      body: JSON.stringify({
        ...form,
        project_id: Number(form.project_id),
        assignee_id: form.assignee_id ? Number(form.assignee_id) : undefined,
      }),
    });
    if (r.ok) onCreated?.();
  }

  return (
    <form onSubmit={submit} className="space-y-2 bg-white p-4 rounded border">
      <h3 className="font-semibold">Buat Tugas</h3>
      <select
        className="w-full border p-2 rounded"
        value={form.project_id}
        onChange={(e) =>
          setForm({ ...form, project_id: Number(e.target.value) })
        }
      >
        <option value={0}>Pilih Proyek</option>
        {projects.map((p: any) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
      <input
        className="w-full border p-2 rounded"
        placeholder="Judul"
        value={form.title}
        onChange={(e) => setForm({ ...form, title: e.target.value })}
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
          value={form.due_date}
          onChange={(e) => setForm({ ...form, due_date: e.target.value })}
        />
      </div>
      <select
        className="w-full border p-2 rounded"
        value={form.status}
        onChange={(e) => setForm({ ...form, status: e.target.value })}
      >
        <option value="TODO">To Do</option>
        <option value="IN_PROGRESS">In Progress</option>
        <option value="DONE">Done</option>
      </select>
      <input
        className="w-full border p-2 rounded"
        placeholder="Assignee ID (opsional)"
        value={form.assignee_id}
        onChange={(e) => setForm({ ...form, assignee_id: e.target.value })}
      />
      <button className="px-3 py-2 bg-blue-600 text-white rounded">
        Simpan
      </button>
    </form>
  );
}
