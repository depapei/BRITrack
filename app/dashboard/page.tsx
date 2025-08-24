"use client";
import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import { FolderIcon } from "@heroicons/react/24/outline";
import ProjectForm from "@/components/ProjectForm";
import TaskForm from "@/components/TaskForm";

export default function Dashboard() {
  const [projects, setProjects] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [notifs, setNotifs] = useState<any[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [user, setUser] = useState<any>(null);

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
    }
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 10000); // refresh setiap 10 detik
    return () => clearInterval(interval);
  }, []);

  const urgent = tasks.filter((t: any) => t.status !== "DONE").slice(0, 3);

  async function sendAll() {
    const r = await fetch("/api/notifications/send", { method: "POST" });
    if (r.ok) load();
  }

  /** ======================
   * Kalender
   =======================*/
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const today = new Date();

  const daysOfWeek = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();

  const dates: (number | null)[] = [];
  for (let i = 0; i < firstDayIndex; i++) dates.push(null);
  for (let i = 1; i <= daysInMonth; i++) dates.push(i);

  return (
    <div className="min-h-screen bg-gray-50 p-8 space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          {/* Logo BRI */}
          <img
            src="/bri-logo.png"
            alt="BRI Logo"
            className="h-10 object-contain"
          />
          <div>
            <h1 className="text-2xl font-bold">
              Welcome, {user ? `${user.name}!` : "Loading..."}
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
          <img
            src="https://i.pravatar.cc/100"
            alt="User"
            className="w-10 h-10 rounded-full object-cover"
          />
        </div>
      </div>

      {/* Row 1: Calendar + Urgent tasks */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Calendar */}
        <div className="bg-white p-5 rounded-xl shadow">
          <h3 className="font-semibold mb-4">
            {currentDate.toLocaleString("en-US", {
              month: "long",
              year: "numeric",
            })}
          </h3>
          <div className="grid grid-cols-7 gap-2 text-center text-sm">
            {daysOfWeek.map((d, index) => (
              <div key={index} className="font-semibold text-gray-500">
                {d}
              </div>
            ))}
            {dates.map((date, i) => (
              <div
                key={i}
                className={`py-2 rounded-full ${
                  date === today.getDate() &&
                  month === today.getMonth() &&
                  year === today.getFullYear()
                    ? "bg-orange-500 text-white font-bold"
                    : date
                    ? "text-gray-700"
                    : "text-transparent"
                }`}
              >
                {date || ""}
              </div>
            ))}
          </div>
        </div>

        {/* Urgent tasks */}
        <div className="bg-white p-5 rounded-xl shadow">
          <h3 className="font-semibold mb-4">Urgent tasks</h3>
          <ul className="space-y-3">
            {urgent.map((t) => (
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
            ))}
            {urgent.length === 0 && (
              <p className="text-gray-400 text-sm">No urgent tasks</p>
            )}
          </ul>
        </div>
      </div>

      {/* Row 2: Project dir + Comments + Team */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Project directory */}
        <div className="bg-white p-5 rounded-xl shadow">
          <h3 className="font-semibold mb-4">Project directory</h3>
          <ul className="space-y-3">
            {projects.map((p) => (
              <li
                key={p.id}
                className="flex justify-between items-center border-b pb-2"
              >
                <div className="flex items-center gap-2">
                  <FolderIcon className="w-5 h-5 text-gray-400" />
                  <span>{p.name}</span>
                </div>
                <div className="flex -space-x-2">
                  <img
                    src="https://i.pravatar.cc/30?img=1"
                    className="w-6 h-6 rounded-full border"
                  />
                  <img
                    src="https://i.pravatar.cc/30?img=2"
                    className="w-6 h-6 rounded-full border"
                  />
                </div>
              </li>
            ))}
            <button className="w-full border rounded-lg py-2 text-sm text-gray-600 mt-2">
              + Add more
            </button>
          </ul>
        </div>

        {/* New comments */}
        <div className="bg-white p-5 rounded-xl shadow flex flex-col justify-between">
          <h3 className="font-semibold mb-4">New comments</h3>
          <ul className="space-y-3">
            {notifs.map((n) => (
              <li
                key={n.id}
                className="flex justify-between items-center bg-gray-50 p-3 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <img
                    src="https://i.pravatar.cc/40"
                    className="w-8 h-8 rounded-full"
                  />
                  <div>
                    <p className="text-sm font-medium">{n.message}</p>
                    <p className="text-xs text-gray-500">{n.project_name}</p>
                  </div>
                </div>
                <ChevronRight size={16} className="text-gray-400" />
              </li>
            ))}
            {notifs.length === 0 && (
              <p className="text-gray-400 text-sm">No comments yet</p>
            )}
          </ul>

          {/* Tags section */}
          <div className="flex gap-2 mt-4 flex-wrap">
            <span className="px-3 py-1 text-xs rounded-lg bg-purple-100 text-purple-600">
              #Research Survey design
            </span>
            <span className="px-3 py-1 text-xs rounded-lg bg-green-100 text-green-600">
              #Strategy SWOT analysis
            </span>
            <span className="px-3 py-1 text-xs rounded-lg bg-yellow-100 text-yellow-600">
              #Operations Structure design
            </span>
          </div>
        </div>

        {/* Team directory */}
        <div className="bg-white p-5 rounded-xl shadow">
          <h3 className="font-semibold mb-4">Team directory</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center bg-gray-50 p-3 rounded-lg">
              <img
                src="https://i.pravatar.cc/60?img=4"
                className="w-12 h-12 rounded-full mx-auto"
              />
              <p className="font-medium text-sm mt-2">Dana R.</p>
              <p className="text-xs text-gray-500">Project Manager</p>
            </div>
            <div className="text-center bg-gray-50 p-3 rounded-lg">
              <img
                src="https://i.pravatar.cc/60?img=5"
                className="w-12 h-12 rounded-full mx-auto"
              />
              <p className="font-medium text-sm mt-2">Elon S.</p>
              <p className="text-xs text-gray-500">Key Account Plann.</p>
            </div>
            <div className="text-center bg-gray-50 p-3 rounded-lg">
              <img
                src="https://i.pravatar.cc/60?img=6"
                className="w-12 h-12 rounded-full mx-auto"
              />
              <p className="font-medium text-sm mt-2">Nancy W.</p>
              <p className="text-xs text-gray-500">Account Manager</p>
            </div>
            <div className="text-center bg-gray-50 p-3 rounded-lg">
              <img
                src="https://i.pravatar.cc/60?img=7"
                className="w-12 h-12 rounded-full mx-auto"
              />
              <p className="font-medium text-sm mt-2">James M.</p>
              <p className="text-xs text-gray-500">Digital Manager</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
