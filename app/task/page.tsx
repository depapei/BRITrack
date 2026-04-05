"use client";
import { useEffect, useState } from "react";
import TaskForm from "@/components/TaskForm";
import StatusBadge from "@/components/StatusBadge";
import { withAuth } from "../config/with-auth";
import {
  Search,
  Calendar,
  ClipboardList,
  FolderKanban,
  ListChecks,
  BarChart3,
} from "lucide-react";

const Dashboard = () => {
  const [projects, setProjects] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  const load = async () => {
    setProjects(await (await fetch("/api/projects")).json());
    setTasks(await (await fetch("/api/tasks")).json());
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 5000);
    return () => clearInterval(interval);
  }, []);

  const total = tasks.length;
  const done = tasks.filter((t: any) => t.status === "DONE").length;
  const progress = total ? Math.round((done * 100) / total) : 0;

  const filteredTasks = tasks.filter((t: any) => {
    const matchSearch = t.title.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "ALL" ? true : t.status === filter;
    return matchSearch && matchFilter;
  });

  return (
    <div className="space-y-6">
      {/* Statistik */}
      <div className="flex justify-center">
        <div className="grid md:grid-cols-3 gap-6 max-w-4xl w-full">
          <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-lg transition">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <FolderKanban size={18} className="text-blue-600" />
              Total Proyek
            </div>
            <div className="text-3xl font-bold text-[#00529C] mt-1">
              {projects.length}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-lg transition">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <ListChecks size={18} className="text-yellow-500" />
              Total Tugas
            </div>
            <div className="text-3xl font-bold text-yellow-500 mt-1">
              {tasks.length}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-lg transition">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <BarChart3 size={18} className="text-green-600" />
              Progress
            </div>
            <div className="text-3xl font-bold text-green-600 mt-1">
              {progress}%
            </div>
          </div>
        </div>
      </div>

      {/* Form & Daftar Tugas */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Form Buat Tugas */}
        <TaskForm onCreated={load} />

        {/* Daftar Tugas */}
        <div className="bg-white shadow rounded-2xl p-6 flex flex-col h-[600px]">
          {/* Header */}
          <div className="flex items-center justify-between mb-4 shrink-0">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-blue-600" />
              Daftar Tugas
            </h3>
            <div className="flex gap-2">
              <a
                className="px-3 py-2 rounded-lg bg-emerald-600 text-white text-sm hover:bg-emerald-700 transition"
                href="/api/report/excel"
              >
                Export Excel
              </a>
              <a
                className="px-3 py-2 rounded-lg bg-slate-700 text-white text-sm hover:bg-slate-800 transition"
                href="/api/report/pdf"
              >
                Export PDF
              </a>
            </div>
          </div>

          {/* Search & Filter */}
          <div className="flex items-center gap-2 mb-4 shrink-0">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Cari tugas..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">Semua</option>
              <option value="TODO">Todo</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="DONE">Selesai</option>
            </select>
          </div>

          {/* List Card Tugas */}
          <div className="flex-1 space-y-3 overflow-y-auto pr-2">
            {filteredTasks.map((t: any) => (
              <div
                key={t.id}
                className="border rounded-xl p-4 bg-gray-50 hover:shadow-md transition"
              >
                <div className="flex justify-between items-center mb-2">
                  <h4 className="font-semibold text-blue-900">{t.title}</h4>
                  <StatusBadge status={t.status} />
                </div>
                {t.description && (
                  <p className="text-sm text-gray-600 mb-2">{t.description}</p>
                )}
                <div className="flex items-center text-xs text-gray-500 gap-4">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {t.dueDate || t.due_date} {/* Handle both cases */}
                  </span>
                  <span className="italic">Proyek: {t.project.name}</span>
                </div>
              </div>
            ))}

            {filteredTasks.length === 0 && (
              <p className="text-gray-500 text-sm mt-4">
                Tidak ada tugas ditemukan.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default withAuth(Dashboard);
