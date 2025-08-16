"use client";
import { useEffect, useState } from "react";
import ProjectForm from "@/components/ProjectForm";
import TaskForm from "@/components/TaskForm";
import StatusBadge from "@/components/StatusBadge";

export default function Dashboard() {
  const [projects, setProjects] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [notifs, setNotifs] = useState<any[]>([]);

  const load = async () => {
    setProjects(await (await fetch("/api/projects")).json());
    setTasks(await (await fetch("/api/tasks")).json());
    setNotifs(await (await fetch("/api/notifications")).json());
  };

  useEffect(() => {
    load();
  }, []);

  const total = tasks.length;
  const done = tasks.filter((t: any) => t.status === "DONE").length;
  const progress = total ? Math.round((done * 100) / total) : 0;

  async function sendAll() {
    const r = await fetch("/api/notifications/send", { method: "POST" });
    if (r.ok) load();
  }

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-4 gap-4">
        <div className="bg-white border rounded p-4">
          <div className="text-sm text-gray-500">Total Proyek</div>
          <div className="text-2xl font-bold">{projects.length}</div>
        </div>
        <div className="bg-white border rounded p-4">
          <div className="text-sm text-gray-500">Total Tugas</div>
          <div className="text-2xl font-bold">{total}</div>
        </div>
        <div className="bg-white border rounded p-4">
          <div className="text-sm text-gray-500">Selesai</div>
          <div className="text-2xl font-bold">{done}</div>
        </div>
        <div className="bg-white border rounded p-4">
          <div className="text-sm text-gray-500">Progress</div>
          <div className="text-2xl font-bold">{progress}%</div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <ProjectForm onCreated={load} />
        <TaskForm onCreated={load} />
      </div>

      <div className="bg-white border rounded p-4">
        <h3 className="font-semibold mb-2">Daftar Tugas</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b">
              <th className="py-2">Task</th>
              <th>Project</th>
              <th>Status</th>
              <th>Due</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((t: any) => (
              <tr key={t.id} className="border-b">
                <td className="py-2">{t.title}</td>
                <td>{t.project_name}</td>
                <td>
                  <StatusBadge status={t.status} />
                </td>
                <td>{t.due_date}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-4 flex gap-2">
          <a
            className="px-3 py-2 rounded bg-emerald-600 text-white text-sm"
            href="/api/report/excel"
          >
            Export Excel
          </a>
          <a
            className="px-3 py-2 rounded bg-slate-700 text-white text-sm"
            href="/api/report/pdf"
          >
            Export PDF
          </a>
        </div>
      </div>

      <div className="bg-white border rounded p-4">
        <div className="flex items-center gap-3 mb-2">
          <h3 className="font-semibold">Notifikasi Deadline</h3>
          <button
            onClick={sendAll}
            className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded"
          >
            Kirim Semua PENDING
          </button>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b">
              <th className="py-2">Pesan</th>
              <th>Tugas</th>
              <th>Proyek</th>
              <th>Status</th>
              <th>Dibuat</th>
              <th>Dikirim</th>
            </tr>
          </thead>
          <tbody>
            {notifs.map((n: any) => (
              <tr key={n.id} className="border-b">
                <td className="py-2">{n.message}</td>
                <td>
                  {n.task_title} ({n.due_date})
                </td>
                <td>{n.project_name}</td>
                <td>{n.status}</td>
                <td>{n.created_at}</td>
                <td>{n.sent_at || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
