"use client";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import ProjectForm from "@/components/ProjectForm";
import { withAuth } from "../config/with-auth";
import {
  FolderKanban,
  ListChecks,
  BarChart3,
  Sparkles,
  Pin,
} from "lucide-react";

const Dashboard = () => {
  const [projects, setProjects] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);

  const load = async () => {
    setProjects(await (await fetch("/api/projects")).json());
    setTasks(await (await fetch("/api/tasks")).json());
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 3000); // refresh tiap 3 detik
    return () => clearInterval(interval);
  }, []);

  const total = tasks.length;
  const done = tasks.filter((t: any) => t.status === "DONE").length;
  const progress = total ? Math.round((done * 100) / total) : 0;

  return (
    <div className="space-y-10 p-6">
      {/* Statistik Card di Tengah */}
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

      {/* Form Buat Proyek */}
      <div className="max-w-2xl mx-auto w-full bg-white rounded-2xl shadow-md p-6">
        <h2 className="text-lg font-semibold mb-4 text-gray-700 flex items-center gap-2">
          <Sparkles size={18} className="text-blue-500" />
          Buat Proyek Baru
        </h2>
        <ProjectForm onCreated={load} />
      </div>

      {/* Daftar Proyek Terbaru */}
      {projects.length > 0 && (
        <div className="max-w-4xl mx-auto space-y-4">
          <h2 className="text-lg font-semibold text-gray-700 flex items-center gap-2">
            <Pin size={18} className="text-red-500" />
            Proyek Terbaru
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            {[...projects]
              .sort((a, b) => b.id - a.id) // urutkan dari id terbesar (terbaru)
              .slice(0, 4)
              .map((p: any) => (
                <div
                  key={p.id}
                  className="bg-white p-4 rounded-xl shadow-sm border hover:shadow-md transition"
                >
                  <h3 className="font-bold text-[#00529C]">{p.name}</h3>
                  <p className="text-sm text-gray-500 line-clamp-2">
                    {p.description || "Tidak ada deskripsi"}
                  </p>
                  <div className="mt-2 text-xs text-gray-400">
                    {format(new Date(p.startDate), "yyyy-MM-dd")} →{" "}
                    {format(new Date(p.endDate), "yyyy-MM-dd")}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default withAuth(Dashboard); 
