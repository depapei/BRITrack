"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Calendar from "@/components/Calender";
import { FolderIcon, EyeIcon } from "@heroicons/react/24/outline"; // ⬅️ tambahin EyeIcon
import TeamDirectory from "@/components/TeamDirectory";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { withAuth } from "../config/with-auth";
import ProjectPreviewModal from "@/components/ProjectPreviewModal"; // ⬅️ import modal
import { never } from "zod";

const Dashboard = () => {
  const [projects, setProjects] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [notifs, setNotifs] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);

  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [loadingNotifs, setLoadingNotifs] = useState(true);
  const [loadingUser, setLoadingUser] = useState(true);

  // 🔹 State untuk modal preview
  const [isOpen, setIsOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<any | null>(null);

  const openPreview = (p: any) => {
    setSelectedProject(p);
    setIsOpen(true);
  };
  const closePreview = () => {
    setIsOpen(false);
    setSelectedProject(null);
  };

  const load = async () => {
    try {
      const [projectsRes, tasksRes, notifsRes, userRes] = await Promise.all([
        fetch("/api/projects").then((r) => r.json()),
        fetch("/api/tasks").then((r) => r.json()),
        fetch("/api/notifications").then((r) => r.json()),
        fetch("/api/users/me").then((r) => r.json()),
      ]);

      setProjects(projectsRes);
      setTasks(tasksRes);
      setNotifs(notifsRes);
      setUser(userRes);
    } catch (err) {
      console.error("Error loading data:", err);
    } finally {
      setLoadingProjects(false);
      setLoadingTasks(false);
      setLoadingNotifs(false);
      setLoadingUser(false);
    }
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 10000);
    return () => clearInterval(interval);
  }, []);

  const urgent = tasks.filter((t: any) => t.status !== "DONE").slice(0, 3);


  async function sendAll() {
    const r = await fetch("/api/notifications/send", { method: "POST" });
    if (r.ok) load();
  }

  // ====== Data untuk chart tasks= =====
  const doneTasks = tasks.filter((t: any) => t.status === "DONE").length;
  const inProgressTasks = tasks.filter(
    (t: any) => t.status === "IN_PROGRESS"
  ).length;
  const todoTasks = tasks.filter((t: any) => t.status === "TODO").length;

  const chartData = [
    { name: "To Do", value: todoTasks, color: "#1d4ed8" }, // biru bg-blue-700
    { name: "In Progress", value: inProgressTasks, color: "#f97316" }, // oranye bg-orange-500
    { name: "Done", value: doneTasks, color: "#16a34a" }, // hijau bg-green-600
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-8 space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <img
            src="/bri-logo.png"
            alt="BRI Logo"
            className="h-10 object-contain"
          />
          <div>
            <h1 className="text-2xl font-bold">
              Welcome,{" "}
              {!loadingUser
                ? user
                  ? `${user.name}!`
                  : "Unknown User"
                : "Loading..."}
            </h1>
            <p className="text-gray-500">Here is your agenda for today</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="text"
            placeholder="Search"
            className="px-4 py-2 rounded-lg border text-sm"
          />
          {/* <img
            src="https://i.pravatar.cc/100"
            alt="User"
            className="w-10 h-10 rounded-full object-cover"
          /> */}
        </div>
      </div>

      {/* Row 1: Calendar + Urgent tasks */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Calendar />
        <div className="bg-white p-5 rounded-xl shadow">
         
          <h3 className="font-semibold mb-4">Today Activity</h3>
          <ul className="space-y-3">
            {loadingTasks ? (
              <p className="text-gray-400 text-sm">Loading tasks...</p>
            ) : urgent.length > 0 ? (
              urgent.map((t) => (
                <li
                  key={t.id}
                  className="flex justify-between items-center border-b pb-2"
                >
                  <div className="flex items-center gap-3">
                    <input type="checkbox" className="w-4 h-4" />
                    <span>{t.title}</span>
                  </div>
                  <span className="text-pink-500 text-xs font-medium">
                    • Today
                  </span>
                </li>
              ))
            ) : (
              <p className="text-gray-400 text-sm">No urgent tasks</p>
            )}
          </ul>
        </div>
      </div>

      {/* Row 2: Project directory + Tasks chart + Team */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Project Directory */}
        <div className="bg-white p-5 rounded-xl shadow">
          <h3 className="font-semibold mb-4">Task Directory</h3>
          <ul className="space-y-3">
            {loadingProjects ? (
              <p className="text-gray-400 text-sm">Loading projects...</p>
            ) : projects.length > 0 ? (
              projects.map((p) => (
                <li
                  key={p.id}
                  className="flex justify-between items-center border-b pb-2"
                >
                  <Link
                    href={`/projectoverview/${p.id}`}
                    className="flex items-center gap-2 hover:underline"
                  >
                    <FolderIcon className="w-5 h-5 text-gray-400" />
                    <span>{p.name}</span>
                  </Link>

                  {/* 🔹 Eye button untuk preview */}
                  <button
                    onClick={() => openPreview(p)}
                    className="flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm"
                  >
                    <EyeIcon className="w-4 h-4" />
                  </button>
                </li>
              ))
            ) : (
              <p className="text-gray-400 text-sm">No projects yet</p>
            )}
          </ul>
        </div>

        {/* Tasks Overview Chart */}
        <div className="bg-white p-5 rounded-xl shadow">
          <h3 className="font-semibold mb-4">Tasks Overview</h3>
          <div className="w-full h-56">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={chartData}
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />



                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-around mt-4 text-sm">
            {chartData.map((d) => (
              <div key={d.name} className="flex items-center gap-2">
                <span
                  className="inline-block w-3 h-3 rounded-full"
                  style={{ backgroundColor: d.color }}
                />
                {d.name} ({d.value})
              </div>
            ))}
          </div>
        </div>

        {/* Team Section */}
        <TeamDirectory />
      </div>
      {/* 🔹 Project Preview Modal */}
      <ProjectPreviewModal
        isOpen={isOpen}
        onClose={closePreview}
        project={selectedProject}
      />
    </div>
  );
};

export default withAuth(Dashboard);
